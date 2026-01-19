/* Pi-hole: A black hole for Internet advertisements
 *  (c) 2017 Pi-hole, LLC (https://pi-hole.net)
 *  Network-wide ad blocking via your own hardware.
 *
 *  This file is copyright under the latest version of the EUPL.
 *  Please see LICENSE file for your rights under this license. */

/* global utils:false, apiFailure:false */

"use strict";

let table;
let projects = [];

function updateEmptyState() {
  if (projects.length === 0) {
    $("#projects-empty-state").show();
    $("#projects-table-container").hide();
  } else {
    $("#projects-empty-state").hide();
    $("#projects-table-container").show();
  }
}

function loadProjects() {
  $.ajax({
    url: document.body.dataset.apiurl + "/projects",
    method: "get",
    dataType: "json",
    success(data) {
      projects = data.projects || [];
      updateEmptyState();
      if (projects.length > 0) {
        table.clear();
        table.rows.add(projects);
        table.draw();
      }
    },
    error() {
      // If the API endpoint doesn't exist yet, just show empty state
      projects = [];
      updateEmptyState();
    },
  });
}

$(() => {
  $("#btnAddProject").on("click", addProject);

  table = $("#projectsTable").DataTable({
    processing: true,
    data: [],
    order: [[0, "asc"]],
    columns: [
      { data: "id", visible: false },
      { data: null, visible: true, orderable: false, width: "15px" },
      { data: "name" },
      { data: "description" },
      { data: "enabled", searchable: false },
      { data: "date_added" },
      { data: null, width: "22px", orderable: false },
    ],
    columnDefs: [
      {
        targets: 1,
        className: "select-checkbox",
        render() {
          return "";
        },
      },
      {
        targets: "_all",
        render: $.fn.dataTable.render.text(),
      },
    ],
    drawCallback() {
      $('button[id^="deleteProject_"]').on("click", deleteProject);
    },
    rowCallback(row, data) {
      const dataId = utils.hexEncode(data.name);
      $(row).attr("data-id", dataId);
      const tooltip =
        "Added: " +
        utils.datetime(data.date_added, false) +
        "\nLast modified: " +
        utils.datetime(data.date_modified, false) +
        "\nDatabase ID: " +
        data.id;
      $("td:eq(1)", row).html(
        '<input id="name_' + dataId + '" title="' + tooltip + '" class="form-control">'
      );
      const nameEl = $("#name_" + dataId, row);
      nameEl.val(data.name);
      nameEl.on("change", editProject);

      const description = data.description !== null ? data.description : "";
      $("td:eq(2)", row).html('<input id="description_' + dataId + '" class="form-control">');
      const descEl = $("#description_" + dataId, row);
      descEl.val(description);
      descEl.on("change", editProject);

      $("td:eq(3)", row).html(
        '<input type="checkbox" id="enabled_' +
          dataId +
          '"' +
          (data.enabled ? " checked" : "") +
          ">"
      );
      const enabledEl = $("#enabled_" + dataId, row);
      enabledEl.bootstrapToggle({
        on: "Enabled",
        off: "Disabled",
        size: "small",
        onstyle: "success",
        width: "80px",
      });
      enabledEl.on("change", editProject);

      $("td:eq(4)", row).text(utils.datetime(data.date_added, false));

      $("td:eq(5)", row).empty();
      const button =
        '<button type="button" class="btn btn-danger btn-xs" id="deleteProject_' +
        dataId +
        '" data-id="' +
        dataId +
        '">' +
        '<span class="far fa-trash-alt"></span>' +
        "</button>";
      $("td:eq(5)", row).html(button);
    },
    select: {
      style: "multi",
      selector: "td:not(:last-child)",
      info: false,
    },
    dom:
      "<'row'<'col-sm-6'l><'col-sm-6'f>>" +
      "<'row'<'col-sm-3'B><'col-sm-9'p>>" +
      "<'row'<'col-sm-12'<'table-responsive'tr>>>" +
      "<'row'<'col-sm-3'B><'col-sm-9'p>>" +
      "<'row'<'col-sm-12'i>>",
    lengthMenu: [
      [10, 25, 50, 100, -1],
      [10, 25, 50, 100, "All"],
    ],
    stateSave: true,
    stateDuration: 0,
    stateSaveCallback(settings, data) {
      utils.stateSaveCallback("projects-table", data);
    },
    stateLoadCallback() {
      const data = utils.stateLoadCallback("projects-table");

      // Return if not available
      if (data === null) {
        return null;
      }

      // Reset visibility of ID column
      data.columns[0].visible = false;
      // Apply loaded state to table
      return data;
    },
  });

  // Disable autocorrect in the search box
  const input = document.querySelector("input[type=search]");
  if (input !== null) {
    input.setAttribute("autocomplete", "off");
    input.setAttribute("autocorrect", "off");
    input.setAttribute("autocapitalize", "off");
    input.setAttribute("spellcheck", false);
  }

  table.on("order.dt", () => {
    const order = table.order();
    if (order[0][0] !== 0 || order[0][1] !== "asc") {
      $("#resetButton").removeClass("hidden");
    } else {
      $("#resetButton").addClass("hidden");
    }
  });

  $("#resetButton").on("click", () => {
    table.order([[0, "asc"]]).draw();
    $("#resetButton").addClass("hidden");
  });

  // Load projects on page load
  loadProjects();
});

// Remove 'bnt-group' class from container, to avoid grouping
$.fn.dataTable.Buttons.defaults.dom.container.className = "dt-buttons";

function deleteProject() {
  const dataId = $(this).attr("data-id");
  const name = utils.hexDecode(dataId);

  if (!confirm('Are you sure you want to delete the project "' + name + '"?')) {
    return;
  }

  utils.disableAll();
  utils.showAlert("info", "", "Deleting project...", name);

  $.ajax({
    url: document.body.dataset.apiurl + "/projects/" + encodeURIComponent(name),
    method: "delete",
    dataType: "json",
    success() {
      utils.enableAll();
      utils.showAlert("success", "far fa-check-circle", "Successfully deleted project", name);
      loadProjects();
    },
    error(data) {
      apiFailure(data);
      utils.enableAll();
      utils.showAlert("error", "", "Error while deleting project " + name, data.responseText);
    },
  });
}

function addProject() {
  const name = $("#new_project_name").val().trim();
  const description = $("#new_project_description").val().trim();

  if (name.length === 0) {
    utils.showAlert("warning", "", "Warning", "Please specify a project name");
    return;
  }

  utils.disableAll();
  utils.showAlert("info", "", "Adding project...", name);

  $.ajax({
    url: document.body.dataset.apiurl + "/projects",
    method: "post",
    dataType: "json",
    processData: false,
    contentType: "application/json; charset=utf-8",
    data: JSON.stringify({
      name,
      description,
      enabled: true,
    }),
    success() {
      utils.enableAll();
      utils.showAlert("success", "far fa-check-circle", "Successfully added project", name);
      $("#new_project_name").val("");
      $("#new_project_description").val("");
      $("#addProjectModal").modal("hide");
      loadProjects();
    },
    error(data) {
      apiFailure(data);
      utils.enableAll();
      utils.showAlert("error", "", "Error while adding new project", data.responseText);
    },
  });
}

function editProject() {
  const elem = $(this).attr("id");
  const tr = $(this).closest("tr");
  const id = tr.attr("data-id");
  const oldName = utils.hexDecode(id);
  const name = tr.find("#name_" + id).val();
  const enabled = tr.find("#enabled_" + id).is(":checked");
  const description = tr.find("#description_" + id).val();

  let done = "edited";
  let notDone = "editing";
  switch (elem) {
    case "enabled_" + id:
      if (!enabled) {
        done = "disabled";
        notDone = "disabling";
      } else {
        done = "enabled";
        notDone = "enabling";
      }

      break;
    case "name_" + id:
      done = "edited name of";
      notDone = "editing name of";
      break;
    case "description_" + id:
      done = "edited description of";
      notDone = "editing description of";
      break;
    default:
      break;
  }

  utils.disableAll();
  utils.showAlert("info", "", "Editing project...", oldName);
  $.ajax({
    url: document.body.dataset.apiurl + "/projects/" + encodeURIComponent(oldName),
    method: "put",
    dataType: "json",
    processData: false,
    contentType: "application/json; charset=utf-8",
    data: JSON.stringify({
      name,
      description,
      enabled,
    }),
    success() {
      utils.enableAll();
      utils.showAlert("success", "far fa-check-circle", "Successfully " + done + " project", name);
      loadProjects();
    },
    error(data) {
      apiFailure(data);
      utils.enableAll();
      utils.showAlert(
        "error",
        "",
        "Error while " + notDone + " project with name " + oldName,
        data.responseText
      );
    },
  });
}
