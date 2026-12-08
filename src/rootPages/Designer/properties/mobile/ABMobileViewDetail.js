/*
 * ABMobileViewDetail
 * A Property manager for our ABMobileViewDetail definitions
 */

import FABMobileView from "./ABMobileView";

export default function (AB) {
   const BASE_ID = "properties_abmobileview_detail";

   const ABMobileView = FABMobileView(AB);
   const L = ABMobileView.L();
   const uiConfig = AB.UISettings.config();

   class ABMobileViewDetailProperty extends ABMobileView {
      constructor() {
         super(BASE_ID, {
            datacollection: "",
            fields: "",
            fieldAdd: "",
            fieldRemove: "",
            showLabel: "",
            emptyText: "",
         });
      }

      static get key() {
         return "mobile-detail";
      }

      ui() {
         const ids = this.ids;

         return super.ui([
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
               view: "fieldset",
               label: L("Fields:"),
               body: {
                  type: "clean",
                  padding: 10,
                  rows: [
                     {
                        id: ids.fields,
                        view: "datatable",
                        editable: true,
                        editaction: "click",
                        autoheight: true,
                        minHeight: 60,
                        select: "row",
                        drag: "order",
                        columns: [
                           {
                              id: "fieldID",
                              header: L("Field"),
                              editor: "richselect",
                              options: [],
                              fillspace: true,
                           },
                           {
                              id: "style",
                              header: L("Style"),
                              editor: "richselect",
                              options: [
                                 { id: "normal", value: L("Normal") },
                                 { id: "title", value: L("Title") },
                                 { id: "total", value: L("Total bar") },
                              ],
                              width: 100,
                           },
                        ],
                        on: {
                           onAfterEditStop: () => this.onChange(),
                           onAfterDrop: () => this.onChange(),
                        },
                     },
                     {
                        cols: [
                           {
                              id: ids.fieldAdd,
                              view: "button",
                              value: L("Add Field"),
                              css: "webix_primary",
                              click: () => {
                                 $$(ids.fields).add({
                                    id: AB.uuid(),
                                    fieldID: "",
                                    style: "normal",
                                 });
                                 this.onChange();
                              },
                           },
                           {
                              id: ids.fieldRemove,
                              view: "button",
                              value: L("Remove Selected"),
                              click: () => {
                                 const $dt = $$(ids.fields);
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
               id: ids.showLabel,
               view: "checkbox",
               name: "showLabel",
               label: L("Show Labels:"),
               labelWidth: uiConfig.labelWidthLarge,
               on: {
                  onChange: () => this.onChange(),
               },
            },
            {
               id: ids.emptyText,
               view: "text",
               name: "emptyText",
               label: L("No Record Text:"),
               labelWidth: uiConfig.labelWidthLarge,
               on: {
                  onChange: () => this.onChange(),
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
       * load the fields of the datacollection's object into the field column
       * @param {string} dcId - id of ABDatacollection
       */
      propertyUpdateFieldOptions(dcId) {
         const dc = this.AB.datacollectionByID(dcId);
         const object = dc?.datasource;
         const options = (object?.fields() || []).map((f) => ({
            id: f.id,
            value: f.label,
         }));

         const col = $$(this.ids.fields).getColumnConfig("fieldID");
         col.collection.clearAll();
         col.collection.parse(options);
         $$(this.ids.fields).refresh();
      }

      populate(view) {
         super.populate(view);

         const ids = this.ids;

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

         const $dt = $$(ids.fields);
         $dt.clearAll();
         $dt.parse(
            (view.settings.fields || []).map((f) => ({
               id: AB.uuid(),
               fieldID: f.fieldID || "",
               style: f.style || "normal",
            })),
         );

         $$(ids.showLabel).setValue(view.settings.showLabel ? 1 : 0);
         $$(ids.emptyText).setValue(view.settings.emptyText || "");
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

         const fields = [];
         $$(ids.fields).eachRow((rowId) => {
            const f = $$(ids.fields).getItem(rowId);
            if (!f.fieldID) return;
            fields.push({ fieldID: f.fieldID, style: f.style || "normal" });
         });
         values.settings.fields = fields;

         return values;
      }
   }

   return ABMobileViewDetailProperty;
}
