<? --[[
*  Pi-hole: A black hole for Internet advertisements
*  (c) 2019 Pi-hole, LLC (https://pi-hole.net)
*  Network-wide ad blocking via your own hardware.
*
*  This file is copyright under the latest version of the EUPL.
*  Please see LICENSE file for your rights under this license.
--]]

mg.include('scripts/lua/header_authenticated.lp','r')
?>

<!-- Title -->
<div class="page-header">
    <h1>Projects</h1>
</div>

<!-- Add Project Modal -->
<div class="modal fade" id="addProjectModal" tabindex="-1" role="dialog" aria-labelledby="addProjectModalLabel">
    <div class="modal-dialog" role="document">
        <div class="modal-content">
            <div class="modal-header">
                <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                    <span aria-hidden="true">&times;</span>
                </button>
                <h4 class="modal-title" id="addProjectModalLabel">Create a new project</h4>
            </div>
            <div class="modal-body">
                <div class="form-group">
                    <label for="new_project_name">Project name:</label>
                    <input id="new_project_name" type="text" class="form-control" placeholder="Enter project name">
                </div>
                <div class="form-group">
                    <label for="new_project_description">Description:</label>
                    <textarea id="new_project_description" class="form-control" rows="3" placeholder="Enter project description (optional)"></textarea>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-default" data-dismiss="modal">Cancel</button>
                <button type="button" id="btnAddProject" class="btn btn-primary">Create project</button>
            </div>
        </div>
    </div>
</div>

<!-- Projects List -->
<div class="row">
    <div class="col-md-12">
        <div class="box" id="projects-list">
            <div class="box-header with-border">
                <h3 class="box-title">
                    Your projects
                </h3>
                <div class="box-tools pull-right">
                    <button type="button" id="btnShowAddModal" class="btn btn-primary btn-sm" data-toggle="modal" data-target="#addProjectModal">
                        <i class="fa fa-plus"></i> Create project
                    </button>
                </div>
            </div>
            <!-- /.box-header -->
            <div class="box-body">
                <!-- Empty State -->
                <div id="projects-empty-state" class="text-center" style="padding: 60px 20px;">
                    <i class="fa fa-folder-open fa-4x text-muted" style="margin-bottom: 20px;"></i>
                    <h3 style="margin-bottom: 10px;">No projects found</h3>
                    <p class="text-muted" style="margin-bottom: 25px; max-width: 400px; margin-left: auto; margin-right: auto;">
                        Projects help you organize and manage your Pi-hole configurations. Create your first project to get started.
                    </p>
                    <button type="button" class="btn btn-primary btn-lg" data-toggle="modal" data-target="#addProjectModal">
                        <i class="fa fa-plus"></i> Create project
                    </button>
                </div>

                <!-- Projects Table (hidden when empty) -->
                <div id="projects-table-container" style="display: none;">
                    <table id="projectsTable" class="table table-striped table-bordered" width="100%">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th></th>
                                <th>Name</th>
                                <th>Description</th>
                                <th>Status</th>
                                <th>Created</th>
                                <th>&nbsp;</th>
                            </tr>
                        </thead>
                    </table>
                    <button type="button" id="resetButton" class="btn btn-default btn-sm text-red hidden">Reset sorting</button>
                </div>
            </div>
            <!-- /.box-body -->
        </div>
        <!-- /.box -->
    </div>
</div>

<script src="<?=pihole.fileversion('vendor/bootstrap-select/bootstrap-select.min.js')?>"></script>
<script src="<?=pihole.fileversion('vendor/bootstrap-toggle/bootstrap-toggle.min.js')?>"></script>
<script src="<?=pihole.fileversion('scripts/js/projects.js')?>"></script>

<? mg.include('scripts/lua/footer.lp','r')?>
