
# Copyright (c) 2026, Pseudocode and contributors
# For license information, please see license.txt

import frappe
from frappe import _
from frappe.utils import get_url, nowdate
from frappe.model.document import Document

class ChangeControl(Document):
    
    
	def onload(self):
		"""Populate production impact assessment table with default activities if empty"""
		if not self.production_impact_assessment_table:
			self.set_production_default_activities()
	
	def set_production_default_activities(self):
		"""Set default activities for Production Department evaluation"""
		production_activities = [
			"BMR/ BPR",
			"Scale up BMR",
			"Exhibit BMR",
			"BOM/ Recipe in ERP system",
			"Equipment Equivalency",
			"Availability of Identical Equipment / Change Parts",
			"Master List of Equipment/ Instrument",
			"Calibration",
			"SOP",
			"Training / Manual / Matrix",
			"Other, if any"
		]
		
		for idx, activity in enumerate(production_activities, start=1):
			self.append("production_impact_assessment_table", {
				"activity": activity,
				"impacted_yes": 0,
				"impacted_no": 0,
				"impacted_tcd": 0,
				"impacted_doc_no_title": "",
				"remarks": ""
			})

def get_permission_query_conditions(user):
    # Agar user System Manager hai to sab dikhe
    if "System Manager" in frappe.get_roles(user):
        return ""

    # Sirf Department Head ke liye rule apply hoga
    if "Department Head" not in frappe.get_roles(user):
        return ""

    # Employee se department nikaalo
    department = frappe.get_value(
        "Employee",
        {"user_id": user},
        "department"
    )

    # Agar employee record nahi mila
    if not department:
        return "1=0"

    # Sirf same department ke CCF visible
    return f"`tabChange Control`.department = '{department}'"

def validate(self):
    # Initiator edit block
    if (
        self.docstatus == 1 and
        self.status == "Under Dept. Head Review" and
        self.owner == frappe.session.user
    ):
        frappe.throw("You cannot edit after sending to Department Head")



@frappe.whitelist()
def send_to_dept_head(docname):
    doc = frappe.get_doc("Change Control", docname)

    if doc.owner != frappe.session.user:
        frappe.throw("You are not allowed")

    if doc.docstatus != 1:
        frappe.throw("Document must be submitted")

    doc.status = "Under Dept. Head Review"
    doc.save(ignore_permissions=True)

    frappe.msgprint("Sent to Department Head for review")

@frappe.whitelist()
def send_to_qa(docname):

    doc = frappe.get_doc("Change Control", docname)

    # 2️⃣ Status check
    if doc.status != "Under Dept. Head Review":
        frappe.throw("Invalid document state")

    # 3️⃣ Mandatory comment check
    if not doc.initiating_comment:
        frappe.throw("Department Head comment is mandatory before sending to QA")

    # 4️⃣ Save reviewer info
    doc.dept_head_reviewed_by = frappe.session.user
    doc.dept_head_reviewed_on = frappe.utils.now()

    # 5️⃣ Change status
    doc.status = "Under QA Review"
    doc.save(ignore_permissions=True)

    frappe.msgprint("Sent to QA successfully")
    
@frappe.whitelist()
def send_to_cft(docname, selected_departments=None):
    """
    Server method to send Change Control to CFT.
    Updates status to 'Under CFT Review' and sends notifications to selected departments' heads.
    """
    doc = frappe.get_doc("Change Control", docname)
    
    # Validate permissions (optional, but good practice)
    doc.check_permission("write")
    
    # Update status
    doc.status = "Under CFT Review"
    doc.cft_sent_date = nowdate()  # Assuming you have a field for this; add if not
    doc.cft_sent_by = frappe.session.user_fullname  # Assuming field exists
    if selected_departments:
        doc.evaluation_departments = selected_departments  # Ensure it's saved
    
    # Save the document
    doc.save()
    
    # Map selected departments to actual department names for querying (based on your multiselect options)
    dept_mapping = {
        'Regulatory Affairs': 'Regulatory Affairs - AP',  
        'Quality Assurance': 'Quality Assurance - AP',
        'AQA': 'AQA - AP',
        'Production': 'Production - AP',
        'Quality control': 'Quality Control - AP',
        'QC Microbiology': 'QC Microbiology - AP',
        'IT': 'IT - AP',
        'Warehouse': 'Warehouse - AP',
        'F&D': 'F&D - AP',
        'HR and Administration': 'HR and Administration - AP',
        'Purchase': 'Purchase - AP',
        'ADL': 'ADL - AP',
        'Project and Engineering': 'Project and Engineering - AP',
        'Customer/Contract Giver': None,  
        'Others': None  
    }
    
    selected_depts_list = [dept.strip() for dept in selected_departments.split(',') if dept.strip()] if selected_departments else []
    
    notifications_sent = []
    
    for dept in selected_depts_list:
        actual_dept = dept_mapping.get(dept)
        if not actual_dept:
            continue  # Skip unmapped
        
        
        # Alternative: Query by role if you have 'Department Head' role per dept
        dept_head_user = frappe.db.get_value("Has Role", 
                                             {"role": "Department Head", "parent": ("like", f"%{actual_dept}%")},
                                             "parent")
        
        if dept_head_user and dept_head_user[1]:  # user_id exists
            user_id = dept_head_user[1]
            recipient_email = frappe.get_value("User", user_id, "email")
            
            if recipient_email:
                # Prepare notification message
                subject = _("Change Control {0} Sent to CFT for Review").format(doc.name)
                message = _("""
                    Dear {0},
                    
                    The Change Control document '{1}' has been sent to CFT for review.
                    Your department ({2}) has been selected for evaluation.
                    
                    Please review and provide your input at your earliest convenience.
                    
                    Document Link: {3}
                    
                    Best regards,
                    {4}
                """).format(dept_head_user[2], doc.name, actual_dept, get_url("/app/change-control/{0}".format(doc.name)), frappe.session.user_fullname)
                
                # Send email
                frappe.sendmail(
                    recipients=recipient_email,
                    subject=subject,
                    message=message,
                    reference_doctype="Change Control",
                    reference_name=doc.name
                )
                
                notifications_sent.append(actual_dept)
                frappe.msgprint(_("Notification sent to Department Head of {0}").format(actual_dept))
    
    # If no heads found, fallback to all active users in dept (optional)
    # for dept in selected_depts_list:
    #     actual_dept = dept_mapping.get(dept)
    #     if actual_dept:
    #         user_emails = frappe.db.sql_list("""
    #             SELECT DISTINCT u.email 
    #             FROM `tabUser` u 
    #             INNER JOIN `tabEmployee` e ON u.name = e.user_id 
    #             WHERE e.department = %s AND e.status = 'Active' AND u.enabled = 1
    #         """, actual_dept)
    #         if user_emails:
    #             # Send bulk email or individual
    
    # Log the action (optional)
    frappe.get_doc({
        "doctype": "Activity Log",
        "subject": _("Sent to CFT"),
        "status": "Success",
        "user": frappe.session.user,
        "reference_doctype": "Change Control",
        "reference_docname": doc.name
    }).insert()
    
    return {
        "status": "success",
        "message": _("Change Control sent to CFT. Notifications sent to: {0}").format(", ".join(notifications_sent)),
        "notifications_sent": notifications_sent
    }
    
@frappe.whitelist()
def submit_cft_review(docname, department):
    """
    Simple version: Append actual dept to completed_cft_depts.
    Maps multiselect depts to actual Employee depts for check.
    """
    doc = frappe.get_doc("Change Control", docname)
    doc.check_permission("write")
    
    # Dept mapping (short multiselect to full Employee depts, from your TAB_GROUPS)
    dept_mapping = {
        'Production': 'Production - AP',
        'Quality control': 'Quality Control - AP',
        'QC Microbiology': 'QC Microbiology - AP',
        'Project and Engineering': 'Project and Engineering - AP',
        'Quality Assurance': 'Quality Assurance - AP',
        'AQA': 'AQA - AP',
        'Warehouse': 'Warehouse - AP',
        'HR and Administration': 'HR and Administration - AP',
        'IT': 'IT - AP',
        'F&D': 'F&D - AP',
        'ADL': 'ADL - AP',
        'Purchase': 'Purchase - AP',
        'Regulatory Affairs': 'Regulatory Affairs - AP',  # Add if needed
        'Customer/Contract Giver': 'Customer/Contract Giver - AP',  # Add if needed
        'Others': 'Others - AP'  # Handle custom
    }
    
    # Get current completed depts as list (actual depts)
    completed_list = doc.completed_cft_depts.split(',') if doc.completed_cft_depts else []
    completed_list = [d.strip() for d in completed_list if d.strip()]
    
    # Add actual department if not already there
    if department not in completed_list:
        completed_list.append(department)
        doc.completed_cft_depts = ','.join(completed_list)
    
    doc.save()
    
    # Get selected depts from multiselect and map to actual depts
    selected_multiselect = [d.strip() for d in doc.evaluation_departments.split(',') if d.strip()]
    selected_actual_depts = [dept_mapping.get(d, d) for d in selected_multiselect]  # Map or use as-is
    
    # Check if all mapped selected depts have completed
    all_completed = all(actual_dept in completed_list for actual_dept in selected_actual_depts)
    
    if all_completed:
        doc.all_cft_completed = 1
        doc.db_set("all_cft_completed", 1)
        doc.save()
        frappe.msgprint(_("All CFT reviews completed! Button will appear on reload."))
    
    # Debug print (remove after testing)
    frappe.msgprint(_("Debug - Completed: {0}, Selected Actual: {1}, All Done: {2}").format(
        ','.join(completed_list), ','.join(selected_actual_depts), all_completed))
    
    return {
        "status": "success",
        "all_completed": all_completed,
        "message": "Review submitted" + (" and all CFT completed!" if all_completed else ""),
        "completed_depts": completed_list,
        "selected_actual": selected_actual_depts  # For console log
    }

@frappe.whitelist()
def send_for_qa_approval(docname):
    """
    Server method to send Change Control for QA Approval after CFT review.
    Updates status to 'Under QA Approval'.
    """
    doc = frappe.get_doc("Change Control", docname)
    
    # Validate permissions
    doc.check_permission("write")
    
    # Update status
    doc.status = "Under QA Approval"
    doc.qa_approval_sent_date = nowdate() 
    doc.qa_approval_sent_by = frappe.session.user_fullname  
    
    doc.save()
    
@frappe.whitelist()
def approve_change_control(docname):
    """
    Approve the Change Control document.
    Only accessible to Quality Assurance role when status is 'Under QA Approval'.
    """
    
    doc = frappe.get_doc("Change Control", docname)
    if doc.status != "Under QA Approval":
        frappe.throw(_("Change Control can only be approved when status is 'Under QA Approval'."))
    
    doc.status = "QA Approved"
    doc.approved_by = frappe.session.user_fullname
    doc.approved_date = frappe.utils.nowdate()
    doc.save()
    
    frappe.db.commit()
    frappe.msgprint(_("Change Control {0} has been approved.").format(docname))
    return {"status": "Approved", "message": _("Approved successfully.")}

@frappe.whitelist()
def reject_change_control(docname):
    """
    Reject the Change Control document.
    Only accessible to Quality Assurance role when status is 'Under QA Approval'.
    """
    
    doc = frappe.get_doc("Change Control", docname)
    if doc.status != "Under QA Approval":
        frappe.throw(_("Change Control can only be rejected when status is 'Under QA Approval'."))
    
    doc.status = "QA Rejected"
    doc.rejected_by = frappe.session.user_fullname
    doc.rejected_date = frappe.utils.nowdate()
    doc.save()
    
    frappe.db.commit()
    frappe.msgprint(_("Change Control {0} has been rejected.").format(docname))
    return {"status": "Rejected", "message": _("Rejected successfully.")}