frappe.listview_settings['Change Control'] = {
    add_fields: ["status"],
    get_indicator: function(doc) {
        if (doc.status === "Under Dept. Head Review") {
            return [__("Under Dept. Head Review"), "orange", "status,=,Under dept. Head Review"];
        }
        else if (doc.status === "Under QA Review") {
            return [__("Under QA Review"), "blue", "status,=, Under QA Review"]
        }
        else if (doc.status === "Under CFT Review") {
            return [__("Under CFT Review"), "purple", "status,=, Under CFT Review"]
        }
        else if (doc.status === "Under QA Approval") {
            return [__("Under QA Approval"), "yellow", "status,=, Under QA Approval"]
        }
        else if (doc.status === "QA Approved") {
            return [__("QA Approved"), "green", "status,=, QA Approved"]
        }
        else if (doc.status === "QA Rejected") {
            return [__("QA Rejected"), "red", "status,=, QA Rejected"]
        }
    }
};