app_name = "apdm_pharma_customapp"
app_title = "Apdm Pharma Customapp"
app_publisher = "Kaushlendra"
app_description = "Apdm Pharma"
app_email = "kaushalendra@skyaitechnologies.com"
app_license = "MIT"

# Includes in <head>
# ------------------

# include js, css files in header of desk.html
# app_include_css = "/assets/apdm_pharma_customapp/css/apdm_pharma_customapp.css"
# app_include_js = "/assets/apdm_pharma_customapp/js/apdm_pharma_customapp.js"

# include js, css files in header of web template
# web_include_css = "/assets/apdm_pharma_customapp/css/apdm_pharma_customapp.css"
# web_include_js = "/assets/apdm_pharma_customapp/js/apdm_pharma_customapp.js"

# include custom scss in every website theme (without file extension ".scss")
# website_theme_scss = "apdm_pharma_customapp/public/scss/website"

# include js, css files in header of web form
# webform_include_js = {"doctype": "public/js/doctype.js"}
# webform_include_css = {"doctype": "public/css/doctype.css"}

# include js in page
# page_js = {"page" : "public/js/file.js"}

# include js in doctype views
# doctype_js = {"doctype" : "public/js/doctype.js"}
# doctype_list_js = {"doctype" : "public/js/doctype_list.js"}
# doctype_tree_js = {"doctype" : "public/js/doctype_tree.js"}
# doctype_calendar_js = {"doctype" : "public/js/doctype_calendar.js"}

# Home Pages
# ----------

# application home page (will override Website Settings)
# home_page = "login"

# website user home page (by Role)
# role_home_page = {
# 	"Role": "home_page"
# }

# Generators
# ----------

# automatically create page for each record of this doctype
# website_generators = ["Web Page"]

# Jinja
# ----------

# add methods and filters to jinja environment
# jinja = {
# 	"methods": "apdm_pharma_customapp.utils.jinja_methods",
# 	"filters": "apdm_pharma_customapp.utils.jinja_filters"
# }

# Installation
# ------------

# before_install = "apdm_pharma_customapp.install.before_install"
# after_install = "apdm_pharma_customapp.install.after_install"

# Uninstallation
# ------------

# before_uninstall = "apdm_pharma_customapp.uninstall.before_uninstall"
# after_uninstall = "apdm_pharma_customapp.uninstall.after_uninstall"

# Integration Setup
# ------------------
# To set up dependencies/integrations with other apps
# Name of the app being installed is passed as an argument

# before_app_install = "apdm_pharma_customapp.utils.before_app_install"
# after_app_install = "apdm_pharma_customapp.utils.after_app_install"

# Integration Cleanup
# -------------------
# To clean up dependencies/integrations with other apps
# Name of the app being uninstalled is passed as an argument

# before_app_uninstall = "apdm_pharma_customapp.utils.before_app_uninstall"
# after_app_uninstall = "apdm_pharma_customapp.utils.after_app_uninstall"

# Desk Notifications
# ------------------
# See frappe.core.notifications.get_notification_config

# notification_config = "apdm_pharma_customapp.notifications.get_notification_config"

# Permissions
# -----------
# Permissions evaluated in scripted ways

# permission_query_conditions = {
# 	"Event": "frappe.desk.doctype.event.event.get_permission_query_conditions",
# }
permission_query_conditions = {
    "Change Control": "apdm_pharma_customapp.apdm_pharma_customapp.doctype.change_control.change_control.get_permission_query_conditions"
}

#
# has_permission = {
# 	"Event": "frappe.desk.doctype.event.event.has_permission",
# }

# DocType Class
# ---------------
# Override standard doctype classes

# override_doctype_class = {
# 	"ToDo": "custom_app.overrides.CustomToDo"
# }

# Document Events
# ---------------
# Hook on document methods and events

# doc_events = {
# 	"*": {
# 		"on_update": "method",
# 		"on_cancel": "method",
# 		"on_trash": "method"
# 	}
# }
# doc_events = {
#   "Change Control": {
#     "on_update": "apdm_pharma_customapp.apdm_pharma_customapp.doctype.change_control.change_control.on_update"
#   }
# }


# Scheduled Tasks
# ---------------

# scheduler_events = {
# 	"all": [
# 		"apdm_pharma_customapp.tasks.all"
# 	],
# 	"daily": [
# 		"apdm_pharma_customapp.tasks.daily"
# 	],
# 	"hourly": [
# 		"apdm_pharma_customapp.tasks.hourly"
# 	],
# 	"weekly": [
# 		"apdm_pharma_customapp.tasks.weekly"
# 	],
# 	"monthly": [
# 		"apdm_pharma_customapp.tasks.monthly"
# 	],
# }

# Testing
# -------

# before_tests = "apdm_pharma_customapp.install.before_tests"

# Overriding Methods
# ------------------------------
#
# override_whitelisted_methods = {
# 	"frappe.desk.doctype.event.event.get_events": "apdm_pharma_customapp.event.get_events"
# }
#
# each overriding function accepts a `data` argument;
# generated from the base implementation of the doctype dashboard,
# along with any modifications made in other Frappe apps
# override_doctype_dashboards = {
# 	"Task": "apdm_pharma_customapp.task.get_dashboard_data"
# }

# exempt linked doctypes from being automatically cancelled
#
# auto_cancel_exempted_doctypes = ["Auto Repeat"]

# Ignore links to specified DocTypes when deleting documents
# -----------------------------------------------------------

# ignore_links_on_delete = ["Communication", "ToDo"]

# Request Events
# ----------------
# before_request = ["apdm_pharma_customapp.utils.before_request"]
# after_request = ["apdm_pharma_customapp.utils.after_request"]

# Job Events
# ----------
# before_job = ["apdm_pharma_customapp.utils.before_job"]
# after_job = ["apdm_pharma_customapp.utils.after_job"]

# User Data Protection
# --------------------

# user_data_fields = [
# 	{
# 		"doctype": "{doctype_1}",
# 		"filter_by": "{filter_by}",
# 		"redact_fields": ["{field_1}", "{field_2}"],
# 		"partial": 1,
# 	},
# 	{
# 		"doctype": "{doctype_2}",
# 		"filter_by": "{filter_by}",
# 		"partial": 1,
# 	},
# 	{
# 		"doctype": "{doctype_3}",
# 		"strict": False,
# 	},
# 	{
# 		"doctype": "{doctype_4}"
# 	}
# ]

# Authentication and authorization
# --------------------------------

# auth_hooks = [
# 	"apdm_pharma_customapp.auth.validate"
# ]
