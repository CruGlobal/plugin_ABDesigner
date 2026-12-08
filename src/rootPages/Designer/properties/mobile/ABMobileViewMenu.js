/*
 * ABMobileViewMenu
 * A Property manager for our ABMobileViewMenu definitions
 */

import FABMobileView from "./ABMobileView";

export default function (AB) {
   const BASE_ID = "properties_abmobileview_menu";

   const ABMobileView = FABMobileView(AB);
   const L = ABMobileView.L();
   const uiConfig = AB.UISettings.config();

   const COLORS = ["", "green", "orange", "red", "blue", "gray", "black"];

   class ABMobileViewMenuProperty extends ABMobileView {
      constructor() {
         super(BASE_ID, {
            orientation: "",
            buttons: "",
            buttonAdd: "",
            buttonRemove: "",
            datacollection: "",
            ruleField: "",
            ruleValues: "",
         });
      }

      static get key() {
         return "mobile-menu";
      }

      ui() {
         const ids = this.ids;

         return super.ui([
            {
               id: ids.orientation,
               name: "orientation",
               view: "richselect",
               label: L("Layout"),
               labelWidth: uiConfig.labelWidthLarge,
               options: [
                  { id: "x", value: L("Row") },
                  { id: "y", value: L("Stacked") },
               ],
               on: {
                  onChange: () => this.onChange(),
               },
            },
            {
               view: "fieldset",
               label: L("Buttons:"),
               body: {
                  type: "clean",
                  padding: 10,
                  rows: [
                     {
                        id: ids.buttons,
                        view: "datatable",
                        editable: true,
                        editaction: "click",
                        autoheight: true,
                        minHeight: 60,
                        select: "row",
                        drag: "order",
                        columns: [
                           {
                              id: "label",
                              header: L("Label"),
                              editor: "text",
                              fillspace: true,
                           },
                           {
                              id: "action",
                              header: L("Action"),
                              editor: "richselect",
                              options: [
                                 { id: "back", value: L("Back") },
                                 { id: "page", value: L("Open Page") },
                              ],
                              width: 90,
                           },
                           {
                              id: "pageID",
                              header: L("Page"),
                              editor: "richselect",
                              options: [],
                              width: 120,
                           },
                           {
                              id: "color",
                              header: L("Color"),
                              editor: "richselect",
                              options: COLORS.map((c) => ({
                                 id: c,
                                 value: c || L("default"),
                              })),
                              width: 80,
                           },
                           {
                              id: "icon",
                              header: L("Icon"),
                              editor: "text",
                              width: 80,
                           },
                           {
                              id: "useRule",
                              header: L("Rule"),
                              template: "{common.checkbox()}",
                              checkValue: 1,
                              uncheckValue: 0,
                              width: 50,
                           },
                        ],
                        on: {
                           onAfterEditStop: () => this.onChange(),
                           onCheck: () => this.onChange(),
                           onAfterDrop: () => this.onChange(),
                        },
                     },
                     {
                        cols: [
                           {
                              id: ids.buttonAdd,
                              view: "button",
                              value: L("Add Button"),
                              css: "webix_primary",
                              click: () => {
                                 $$(ids.buttons).add({
                                    id: AB.uuid(),
                                    label: L("Button"),
                                    action: "back",
                                    pageID: "",
                                    color: "",
                                    icon: "",
                                    useRule: 0,
                                 });
                                 this.onChange();
                              },
                           },
                           {
                              id: ids.buttonRemove,
                              view: "button",
                              value: L("Remove Selected"),
                              click: () => {
                                 const $dt = $$(ids.buttons);
                                 const sel = $dt.getSelectedId();
                                 if (!sel) return;
                                 $dt.remove(sel);
                                 this.onChange();
                              },
                           },
                        ],
                     },
                  ],
               },
            },
            {
               view: "fieldset",
               label: L("Rule (for buttons marked Rule):"),
               body: {
                  type: "clean",
                  padding: 10,
                  rows: [
                     {
                        id: ids.datacollection,
                        name: "dataviewID",
                        view: "richselect",
                        label: L("Data Source"),
                        labelWidth: uiConfig.labelWidthLarge,
                        on: {
                           onChange: (dcId, oldDcId) => {
                              if (dcId == oldDcId) return;
                              this.propertyUpdateFieldOptions(dcId);
                              this.onChange();
                           },
                        },
                     },
                     {
                        id: ids.ruleField,
                        name: "ruleField",
                        view: "richselect",
                        label: L("Field"),
                        labelWidth: uiConfig.labelWidthLarge,
                        options: [],
                        on: {
                           onChange: () => this.onChange(),
                        },
                     },
                     {
                        id: ids.ruleValues,
                        name: "ruleValues",
                        view: "text",
                        label: L("Is one of"),
                        placeholder: L("Draft,Submitted"),
                        labelWidth: uiConfig.labelWidthLarge,
                        on: {
                           onChange: () => this.onChange(),
                        },
                     },
                  ],
               },
            },
         ]);
      }

      async init(AB) {
         this.AB = AB;

         await super.init(AB);
      }

      /**
       * @method propertyUpdateFieldOptions
       * load the fields of the datacollection's object into the rule field list
       * @param {string} dcId - id of ABDatacollection
       */
      propertyUpdateFieldOptions(dcId) {
         const dc = this.AB.datacollectionByID(dcId);
         const object = dc?.datasource;
         const options = (object?.fields() || []).map((f) => ({
            id: f.id,
            value: f.label,
         }));

         const $field = $$(this.ids.ruleField);
         $field.define("options", options);
         $field.refresh();
      }

      populate(view) {
         super.populate(view);

         const ids = this.ids;

         $$(ids.orientation).setValue(view.settings.orientation || "x");

         // page options for the button table
         const pageOptions = view.application
            .pages(() => true, true)
            .map((p) => {
               const parent = p.parent;
               return {
                  id: p.id,
                  value: parent?.label
                     ? `${parent.label} -> ${p.label}`
                     : p.label,
               };
            });
         const $dt = $$(ids.buttons);
         $dt.getColumnConfig("pageID").collection.clearAll();
         $dt.getColumnConfig("pageID").collection.parse(pageOptions);
         $dt.clearAll();
         $dt.parse(
            (view.settings.buttons || []).map((b) => ({
               id: b.id || AB.uuid(),
               label: b.label || "",
               action: b.action || "back",
               pageID: b.pageID || "",
               color: b.color || "",
               icon: b.icon || "",
               useRule: b.useRule ? 1 : 0,
            })),
         );

         const dcID = view.settings.dataviewID || null;
         const dcOptions = view.application
            .datacollectionsIncluded()
            .map((d) => {
               return {
                  id: d.id,
                  value: d.label,
                  icon:
                     d.sourceType == "query"
                        ? "fa fa-filter"
                        : "fa fa-database",
               };
            });
         const $dc = $$(ids.datacollection);
         $dc.define("options", dcOptions);
         $dc.define("value", dcID);
         $dc.refresh();

         this.propertyUpdateFieldOptions(dcID);
         $$(ids.ruleField).setValue(view.settings.ruleField || "");
         $$(ids.ruleValues).setValue(
            (view.settings.ruleValues || []).join(","),
         );
      }

      defaultValues() {
         const ViewClass = this.ViewClass();
         return ViewClass ? ViewClass.defaultValues() : null;
      }

      /**
       * @method values
       * return the values for this form.
       * @return {obj}
       */
      values() {
         const ids = this.ids;

         const values = super.values();

         values.settings = $$(ids.component).getValues();

         const buttons = [];
         $$(ids.buttons).eachRow((rowId) => {
            const b = $$(ids.buttons).getItem(rowId);
            buttons.push({
               id: `${b.id}`,
               label: b.label || "",
               action: b.action == "page" ? "page" : "back",
               pageID: b.action == "page" ? b.pageID || "" : "",
               color: b.color || "",
               icon: b.icon || "",
               useRule: b.useRule ? true : false,
            });
         });
         values.settings.buttons = buttons;

         values.settings.ruleValues = (values.settings.ruleValues || "")
            .split(",")
            .map((v) => v.trim())
            .filter((v) => v);

         return values;
      }
   }

   return ABMobileViewMenuProperty;
}
