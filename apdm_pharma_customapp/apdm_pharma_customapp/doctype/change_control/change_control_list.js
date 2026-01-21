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
    }
};