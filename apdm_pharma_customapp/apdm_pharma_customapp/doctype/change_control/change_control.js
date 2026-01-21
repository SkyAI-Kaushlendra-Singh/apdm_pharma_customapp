frappe.ui.form.on('Change Control', {
  onload: async function(frm) {
    if (frm.is_new()) {
      frm.set_value('initiating_person', frappe.session.user_fullname);
      frm.set_value('initiator_name', frappe.session.user_fullname);

      let username = frappe.session.user;
      let dept_result = await frappe.db.get_value('Employee', { user_id: username }, 'department');

      if (dept_result?.message?.department) {
        frm.set_value('department', dept_result.message.department);
        frm.set_df_property('department', 'read_only', 1);
        console.log("Department set to:", dept_result.message.department);
      }
    }
    
    // Populate production activities if new document for CFT users
    if (frappe.user.has_role('Cross Functional Team') && (!frm.doc.production_impact_assessment_table || frm.doc.production_impact_assessment_table.length === 0)) {
      let production_activities = [
        "BMR/ BPR",
        "Scale up BMR",
        "Exhibit BMR",
        "BOM/Recipe in ERP System",
        "Equipment Equivalency",
        "Availability of Identical Equipment",
        "Master List of Equipment/ Instrument",
        "Calibration",
        "SOP",
        "Training / Manual / Matrix",
        "Other, if any"
      ];
      
      production_activities.forEach(function(activity) {
        let row = frm.add_child('production_impact_assessment_table');
        row.activity = activity;
        row.impacted_yes = 0;
        row.impacted_no = 0;
        row.impacted_tcd = 0;
      });
      
      frm.refresh_field('production_impact_assessment_table');
    }
    
    // Multi-select for Change Area (set query if needed)
    frm.set_query('change_area', function() {
      return {};
    });
  },
  
  refresh: function(frm) { 
    console.log("User:", frappe.session.user);
    console.log("Is Dept Head:", frappe.user.has_role('Department Head'));
    console.log("Is CFT:", frappe.user.has_role('Cross Functional Team'));

    // Initially hide all CFT sections for everyone (including new forms)
    frm.set_df_property('review_by_initiating_department_head_section','hidden',1);
    frm.set_df_property('evaluation_required_by_other_department_section','hidden',1);
    frm.set_df_property('categorization_section','hidden',1);

    if (frappe.user.has_role('Department Head')) {
      frm.set_df_property('review_by_initiating_department_head_section','hidden', 0);
      frm.set_value('initiating_identified_by', frappe.session.user_fullname);
    }
    if (frappe.user.has_role('Quality Assurance')) {
      frm.set_df_property('initiating_comment', 'read_only', 1);
      frm.set_df_property('initiating_identified_by', 'read_only', 1);
      frm.set_df_property('initiating_identified_date', 'read_only', 1);
      frm.set_df_property('evaluation_required_by_other_department_section','hidden',0);
      frm.set_df_property('categorization_section','hidden',0);
      frm.set_value('evaluated_by_qa', frappe.session.user_fullname);
      
      // Render evaluation_departments multiselect for QA
      render_multiselect(frm);
    }

    if (frappe.user.has_role('Cross Functional Team')) {
      frm.set_df_property('evaluation_required_by_other_department_section','hidden',0);
      frm.set_df_property('categorization_section','hidden',0);
      frm.set_df_property('categorization','read_only',1);
      frm.set_df_property('risk_assessment','read_only',1);
    }
    if (!!frm.doc.initiating_comment){
      frm.set_df_property('review_by_initiating_department_head_section', 'hidden', 0);
    }

    // Re-add TAB_GROUPS for section visibility
    const TAB_GROUPS = {
      PRODUCTION: {
        departments: ["Production - AP"],
        sections: ["production_evaluation_section", "section_break_gcotg"]
      },
      PROJECT_ENGINEERING: {
        departments: ["Project and Engineering - AP"],
        sections: ["project_and_engineering_evaluation_section", "section_break_mhm6a"]
      },
      Quality_Assurance: {
        departments: ["Quality Assurance - AP"],
        sections: ["quality_assurance_evaluation_section", "section_break_x1d7o"]
      },
      Quality_Control: {
        departments: ["Quality Control - AP"],
        sections: ["quality_control_evaluation_section", "section_break_fx1tx"]
      },
      QC_Microbiology: {
        departments: ["QC Microbiology - AP"],
        sections: ["quality_control_microbiology_evaluation_section", "section_break_mhdy0"]
      },
      Warehouse: {
        departments: ["Warehouse - AP"],
        sections: ["warehouse_evaluation_section", "section_break_3ouzi"]
      },
      HR_and_Administration: {
        departments: ["HR and Administration - AP"],
        sections: ["human_resources_and_administration_evaluation_section", "section_break_bo54w"]
      },
      IT: {
        departments: ["IT - AP"],
        sections: ["information_technology_evaluation_section", "section_break_ws7cx"]
      },
      F_and_D: {
        departments: ["F&D - AP"],
        sections: ["formulation_and_development_evaluation_section","section_break_jicsp"]
      },
      ADL:{
        departments: ["ADL - AP"],
        sections: ["analytical_development_laboratory_evaluation_section", "section_break_jntoc"]
      },
      AQA: {
        departments: ["AQA - AP"],
        sections: ["analytical_quality_assurance_evaluation_section", "section_break_8pbeu"]
      },
      Purchase: {
        departments: ["Purchase - AP"],
        sections: ["purchase_evaluation_section", "section_break_pzqrv"]
      }
    };

    // Define editable fields per group (update with actual field names)
    const FIELD_GROUPS = {
      PRODUCTION: ['production_comment', 'production_risk_assessment'],  // Update with actual editable fields
      PROJECT_ENGINEERING: ['project_and_engineering_impact_assessment_table','project_and_engineering_comment', 'project_and_engineering_identified_by', 'project_and_engineering_identified_date', 'project_and_engineering_tcd'],  // Update
      Quality_Assurance: ['qa_comment', 'qa_evaluation'],  // Update
      Quality_Control: ['quality_control_comment', 'quality_control_identified_by', 'quality_control_identified_date', 'quality_control_tcd'],  // Update
      QC_Microbiology: ['qc_micro_comment'],  // Update
      Warehouse: ['warehouse_comment'],  // Update
      HR_and_Administration: ['hr_comment'],  // Update
      IT: ['it_comment'],  // Update
      F_and_D: ['fd_comment'],  // Update
      ADL: ['adl_comment'],  // Update
      AQA: ['aqa_comment'],  // Update
      Purchase: ['purchase_comment']  // Update
    };

    // Mapping from multiselect options to TAB_GROUPS keys
    const DEPT_TO_GROUP_MAP = {
      'Regulatory Affairs': null,
      'Quality Assurance': 'Quality_Assurance',
      'AQA': 'AQA',
      'Production': 'PRODUCTION',
      'Quality control': 'Quality_Control',
      'QC Microbiology': 'QC_Microbiology',
      'IT': 'IT',
      'Warehouse': 'Warehouse',
      'F&D': 'F_and_D',
      'HR and Administration': 'HR_and_Administration',
      'Purchase': 'Purchase',
      'ADL': 'ADL',
      'Project and Engineering': 'PROJECT_ENGINEERING',
      'Customer/Contract Giver': null,
      'Others': null
    };

    // Hide all sections initially
    Object.values(TAB_GROUPS).forEach(group => {
      group.sections.forEach(section => {
        frm.set_df_property(section, "hidden", 1);
      });
    });

    if (!frappe.session.user || frappe.session.user === "Administrator") {
      return;
    }

    frappe.db.get_value("Employee", { user_id: frappe.session.user }, "department").then(r => {
      const user_dept = r?.message?.department;
      if (!user_dept) return;

      console.log("User Department:", user_dept);

      // Lock QA evaluation fields after sending to CFT
      if (frm.doc.status === "Under CFT Review") {
        frm.set_df_property('evaluation_departments', 'read_only', 1);
        frm.set_df_property('evaluated_by_qa', 'read_only', 1);
        frm.set_df_property('evaluated_date', 'read_only', 1);
        frm.set_df_property('initiating_comment', 'read_only', 1);
        frm.set_df_property('initiating_identified_by', 'read_only', 1);
        frm.set_df_property('initiating_identified_date', 'read_only', 1);
        frm.set_df_property('categorization','read_only',1);
        frm.set_df_property('risk_assessment','read_only',1);
      }

      let should_show_sections = false;

      // Existing logic for non-CFT phases
      if (!frm.doc.evaluation_departments || frm.doc.status !== "Under CFT Review") {
        Object.entries(TAB_GROUPS).forEach(([group_key, group]) => {
          if (group.departments.includes(user_dept)) {
            group.sections.forEach(section => {
              frm.set_df_property(section, "hidden", 0);
            });
            should_show_sections = true;
          }
        });
      } else {
        // CFT phase: Show only matching selected sections for CFT users
        const selected_depts = frm.doc.evaluation_departments.split(', ').filter(dept => dept.trim());
        console.log("Selected Depts for CFT:", selected_depts);

        // Get selected groups
        const selected_groups = new Set();
        selected_depts.forEach(selected_dept => {
          const group_key = DEPT_TO_GROUP_MAP[selected_dept];
          if (group_key && TAB_GROUPS[group_key]) {
            selected_groups.add(group_key);
          }
        });

        // For CFT users: Show selected sections, but control editability
        if (frappe.user.has_role('Cross Functional Team') && selected_groups.size > 0) {
          console.log("CFT user detected - showing selected sections with conditional editability");

          // Find matching group for user
          let matching_group = null;
          Object.entries(TAB_GROUPS).forEach(([group_key, group]) => {
            if (group.departments.includes(user_dept) && selected_groups.has(group_key)) {
              matching_group = group_key;
            }
          });

          // Show all selected sections
          selected_groups.forEach(group_key => {
            TAB_GROUPS[group_key].sections.forEach(section => {
              frm.set_df_property(section, "hidden", 0);
            });
          });

          // Apply editability
          selected_groups.forEach(group_key => {
            const fields = FIELD_GROUPS[group_key] || [];
            if (group_key === matching_group) {
              // Editable for matching
              fields.forEach(fieldname => {
                if (frm.fields_dict[fieldname]) {
                  frm.set_df_property(fieldname, 'read_only', 0);
                }
              });
              console.log(`Editable for matching group: ${group_key}`);
            } else {
              // Read-only for non-matching
              fields.forEach(fieldname => {
                if (frm.fields_dict[fieldname]) {
                  frm.set_df_property(fieldname, 'read_only', 1);
                }
              });
              console.log(`Read-only for non-matching group: ${group_key}`);
            }
          });

          if (matching_group) {
            should_show_sections = true;
          } else {
            console.log("No matching dept for CFT user - sections shown but all fields read-only");
          }
        } else {
          // For non-CFT in CFT phase: Show only user's matching selected section
          selected_depts.forEach(selected_dept => {
            const group_key = DEPT_TO_GROUP_MAP[selected_dept];
            if (group_key && TAB_GROUPS[group_key] && TAB_GROUPS[group_key].departments.includes(user_dept)) {
              TAB_GROUPS[group_key].sections.forEach(section => {
                frm.set_df_property(section, "hidden", 0);
              });
              should_show_sections = true;
            }
          });
        }
      }
    });
    
    // Initiator submit ke baad
    if (frm.doc.docstatus === 1 && frm.doc.status === "Draft" && frm.doc.owner === frappe.session.user) {
      frm.add_custom_button(__('Send to Dept Head'), () => {
        frappe.call({
          method: "apdm_pharma_customapp.apdm_pharma_customapp.doctype.change_control.change_control.send_to_dept_head",
          args: { docname: frm.doc.name },
          callback: function() { frm.reload_doc(); }
        });
      }).addClass("btn-primary");
    }

    // Initiator ko lock karo
    if (frm.doc.docstatus === 1 && frm.doc.owner === frappe.session.user && ["Under Dept. Head Review"].includes(frm.doc.status) && !frappe.user.has_role("Quality Assurance")) {
      frm.disable_form();
    }
    
    if (frappe.user.has_role("Department Head") && frm.doc.docstatus === 1 && frm.doc.status === "Under Dept. Head Review" && frm.doc.initiating_comment) {
      frm.add_custom_button(__('Send to QA'), () => {
        frappe.call({
          method: "apdm_pharma_customapp.apdm_pharma_customapp.doctype.change_control.change_control.send_to_qa",
          args: { docname: frm.doc.name },
          callback: () => frm.reload_doc()
        });
      }).addClass("btn-primary");
    }

    // NEW: Add "Send to CFT" button for QA user after evaluation
    if (frappe.user.has_role("Quality Assurance") && 
        frm.doc.docstatus === 1 && 
        frm.doc.evaluation_departments && 
        frm.doc.status === "Under QA Review"  
       ) {
      frm.add_custom_button(__('Send to CFT'), () => {
        frappe.call({
          method: "apdm_pharma_customapp.apdm_pharma_customapp.doctype.change_control.change_control.send_to_cft",  
          args: { 
            docname: frm.doc.name,
            selected_departments: frm.doc.evaluation_departments  
          },
          callback: () => {
            frm.reload_doc();  
          }
        });
      }).addClass("btn-primary");
    }

    // Render multiselects for change_area and market
    render_change_area_multiselect(frm);
    render_market_multiselect(frm);
  },

  department: function(frm) {
    // Your existing department logic here if any
  },
  
  change_area: function(frm) {
    if (frm.doc.change_area && frm.doc.change_area.includes("Others")) {
      frm.set_df_property('others_specify', 'reqd', 1);
      frm.set_df_property('others_specify', 'hidden', 0);
    } else {
      frm.set_df_property('others_specify', 'hidden', 1);
      frm.set_df_property('others_specify', 'reqd', 0);
    }
  },
  
  market: function(frm) {
    if (frm.doc.market && frm.doc.market.includes("Other Markets")) {
     frm.set_df_property('other_markets_specify', 'reqd', 1);
     frm.set_df_property('other_markets_specify', 'hidden', 0);
    } else {
     frm.set_df_property('other_markets_specify', 'hidden', 1);
     frm.set_df_property('other_markets_specify', 'reqd', 0);
    }
  },
 
  evaluation_departments: function(frm) {
    if (frm.doc.evaluation_departments && frm.doc.evaluation_departments.includes("Others")) {
     frm.set_df_property('dept_others_specify', 'reqd', 1);
     frm.set_df_property('dept_others_specify', 'hidden', 0);
    } else {
     frm.set_df_property('dept_others_specify', 'hidden', 1);
     frm.set_df_property('dept_others_specify', 'reqd', 0);
    }
  }
});

// Function to render evaluation_departments multiselect (with fixes)
function render_multiselect(frm) {
  console.log("render_multiselect called for QA"); // Debug log
  let field = frm.fields_dict.evaluation_departments;
  if (!field || !field.$wrapper) {
    console.log("Field or wrapper not found for evaluation_departments"); // Debug
    return;
  }

  let control = field.$wrapper.find('.control-input');
  if (!control.length) control = field.$wrapper;

  // Cleanup previous listeners to avoid duplicates
  $(document).off('click.multiselect-eval');

  let dept_options = [
    'Regulatory Affairs', 'Quality Assurance', 'AQA', 'Production',
    'Quality control', 'QC Microbiology', 'IT', 'Warehouse', 'F&D',
    'HR and Administration', 'Purchase', 'ADL',
    'Project and Engineering', 'Customer/Contract Giver', 'Others'
  ];

  control.html(`
    <div class="awesomplete-wrapper" style="position:relative;">
      <input type="text" class="form-control multiselect-input"
             placeholder="Select departments" readonly>
      <div class="multiselect-dropdown"
           style="display:none; position:absolute; width:100%; z-index:1000;">
        ${dept_options.map(opt => `
          <div class="multiselect-option" data-value="${opt}">
            <input type="checkbox"> ${opt}
          </div>
        `).join('')}
      </div>
    </div>
  `);

  let $input = control.find('.multiselect-input');
  let $dropdown = control.find('.multiselect-dropdown');

  console.log("Multiselect HTML rendered"); // Debug

  $input.on('click', () => $dropdown.toggle());

  $dropdown.on('click', '.multiselect-option', function () {
    let cb = $(this).find('input');
    cb.prop('checked', !cb.prop('checked'));

    let selected = [];
    $dropdown.find('input:checked').each(function () {
      selected.push($(this).closest('.multiselect-option').data('value'));
    });

    frm.set_value('evaluation_departments', selected.join(', '));
    $input.val(selected.join(', '));
    frm.trigger('evaluation_departments'); // Trigger change event for validation
  });

  if (frm.doc.evaluation_departments) {
    let existing = frm.doc.evaluation_departments.split(', ');
    existing.forEach(val => {
      $dropdown.find(`[data-value="${val}"] input`).prop('checked', true);
    });
    $input.val(frm.doc.evaluation_departments);
  }

  // Close dropdown when clicking outside (with unique namespace)
  $(document).on('click.multiselect-eval', function (e) {
    if (!$(e.target).closest('.awesomplete-wrapper').length) {
      $dropdown.hide();
    }
  });
}

// Separate function for change_area multiselect
function render_change_area_multiselect(frm) {
  if (!frm.fields_dict.change_area || !frm.fields_dict.change_area.$wrapper) return;

  // Add CSS if not present
  if (!$('#change-area-multiselect-css').length) {
    $('head').append(`
      <style id="change-area-multiselect-css">
        .multiselect-input { cursor: pointer !important; background-color: #fff !important; }
        .multiselect-dropdown { background: white; border: 1px solid #d1d8dd; border-radius: 4px; box-shadow: 0 2px 8px rgba(0,0,0,0.15); max-height: 250px; overflow-y: auto; z-index: 1000; margin-top: 2px; }
        .multiselect-option { padding: 10px 12px; cursor: pointer; transition: background-color 0.2s; display: flex; align-items: center; }
        .multiselect-option:hover { background-color: #f5f7fa; }
        .multiselect-option input[type="checkbox"] { margin-right: 10px; cursor: pointer; }
      </style>
    `);
  }
  
  let options = ['Product', 'Instrument', 'STP', 'Utility', 'Facility', 'BMR/BPR', 
                 'Equipment', 'Software', 'Protocol', 'Process', 'MFC/MPC', 'Hardware', 
                 'SOP', 'Specification', 'TDS', 'Material', 'Stability', 'Validation', 
                 'Qualification', 'System', 'Art Work', 'Area', 'Material code', 
                 'Product code', 'Others'];
  
  let control = frm.fields_dict.change_area.$wrapper.find('.control-input');
  if (!control.length) control = frm.fields_dict.change_area.$wrapper;
  
  // Cleanup
  $(document).off('click.multiselect-changearea');
  
  control.html(`
    <div class="awesomplete-wrapper">
      <input type="text" class="form-control multiselect-input" placeholder="Click to select multiple options" readonly>
      <div class="multiselect-dropdown" style="display:none; position:absolute; width:100%;">
        ${options.map(opt => `
          <div class="multiselect-option" data-value="${opt}">
            <input type="checkbox"> ${opt}
          </div>
        `).join('')}
      </div>
    </div>
  `);
  
  let $input = control.find('.multiselect-input');
  let $dropdown = control.find('.multiselect-dropdown');
  
  $input.on('click', function() { $dropdown.toggle(); });
  
  $dropdown.find('.multiselect-option').on('click', function() {
    let checkbox = $(this).find('input[type="checkbox"]');
    checkbox.prop('checked', !checkbox.prop('checked'));
    
    let selected = [];
    $dropdown.find('input[type="checkbox"]:checked').each(function() {
      selected.push($(this).closest('.multiselect-option').data('value'));
    });
    
    frm.set_value('change_area', selected.join(', '));
    $input.val(selected.join(', '));
    frm.trigger('change_area'); // Trigger change
  });
  
  if (frm.doc.change_area) {
    let existing = frm.doc.change_area.split(', ');
    existing.forEach(val => {
      $dropdown.find(`.multiselect-option[data-value="${val}"] input`).prop('checked', true);
    });
    $input.val(frm.doc.change_area);
  }
  
  $(document).on('click.multiselect-changearea', function(e) {
    if (!$(e.target).closest('.awesomplete-wrapper').length) {
      $dropdown.hide();
    }
  });
}

// Separate function for market multiselect (similar to above)
function render_market_multiselect(frm) {
  if (!frm.fields_dict.market || !frm.fields_dict.market.$wrapper) return;

  let market_options = ['USA', 'EU', 'Domestic', 'Not Applicable', 'Other Markets'];
  
  let control = frm.fields_dict.market.$wrapper.find('.control-input');
  if (!control.length) control = frm.fields_dict.market.$wrapper;
  
  // Cleanup
  $(document).off('click.multiselect-market');
  
  control.html(`
    <div class="awesomplete-wrapper">
      <input type="text" class="form-control multiselect-input" placeholder="Click to select multiple markets" readonly>
      <div class="multiselect-dropdown" style="display:none; position:absolute; width:100%;">
        ${market_options.map(opt => `
          <div class="multiselect-option" data-value="${opt}">
            <input type="checkbox"> ${opt}
          </div>
        `).join('')}
      </div>
    </div>
  `);
  
  let $input = control.find('.multiselect-input');
  let $dropdown = control.find('.multiselect-dropdown');
  
  $input.on('click', function() { $dropdown.toggle(); });
  
  $dropdown.find('.multiselect-option').on('click', function() {
    let checkbox = $(this).find('input[type="checkbox"]');
    checkbox.prop('checked', !checkbox.prop('checked'));
    
    let selected = [];
    $dropdown.find('input[type="checkbox"]:checked').each(function() {
      selected.push($(this).closest('.multiselect-option').data('value'));
    });
    
    frm.set_value('market', selected.join(', '));
    $input.val(selected.join(', '));
    frm.trigger('market'); // Trigger change
  });
  
  if (frm.doc.market) {
    let existing = frm.doc.market.split(', ');
    existing.forEach(val => {
      $dropdown.find(`.multiselect-option[data-value="${val}"] input`).prop('checked', true);
    });
    $input.val(frm.doc.market);
  }
  
  $(document).on('click.multiselect-market', function(e) {
    if (!$(e.target).closest('.awesomplete-wrapper').length) {
      $dropdown.hide();
    }
  });
}