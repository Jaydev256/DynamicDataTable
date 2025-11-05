"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  DataGrid,
  GridColDef,
  GridRowsProp,
  GridRowModesModel,
  GridRowModes,
  GridToolbarContainer,
  GridActionsCellItem,
  GridColumnVisibilityModel,
} from "@mui/x-data-grid";
import {
  Button,
  Box,
  Modal,
  Checkbox,
  FormControlLabel,
  TextField,
  Dialog,
  DialogTitle,
  DialogActions,
  createTheme,
  ThemeProvider,
  useMediaQuery,
  Typography,
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  DarkMode,
  LightMode,
} from "@mui/icons-material";
import Papa from "papaparse";

// 🎨 Modal style
const modalStyle = {
  position: "absolute" as const,
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: "90%",
  maxWidth: 400,
  bgcolor: "background.paper",
  borderRadius: "8px",
  boxShadow: 24,
  p: 4,
};

interface EditToolbarProps{
  handleSaveAll:()=>void;
  handleCancelAll:()=>void;
}

// 🧰 Custom Toolbar
function EditToolbar({ handleSaveAll, handleCancelAll }: EditToolbarProps) {
  return (
    <GridToolbarContainer>
      <Button onClick={handleSaveAll} startIcon={<SaveIcon />} color="success">
        Save All
      </Button>
      <Button onClick={handleCancelAll} startIcon={<CancelIcon />} color="error">
        Cancel All
      </Button>
    </GridToolbarContainer>
  );
}

export default function TableView() {
  const [darkMode, setDarkMode] = useState(false);
  const theme = createTheme({ palette: { mode: darkMode ? "dark" : "light" } });
  const isMobile = useMediaQuery("(max-width:600px)");

  // 🧾 Rows
  const [rows, setRows] = useState<GridRowsProp>([
    {
      id: 1,
      name: "John Doe",
      email: "john@example.com",
      age: 28,
      role: "Admin",
      department: "Engineering",
      location: "New York",
    },
    {
      id: 2,
      name: "Jane Smith",
      email: "jane@example.com",
      age: 34,
      role: "User",
      department: "Marketing",
      location: "Delhi",
    },
  ]);

  // 🔧 States
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({});
  const [deleteDialog, setDeleteDialog] = useState<null | number>(null);
  const [open, setOpen] = useState(false);
  const [newField, setNewField] = useState("");
  const [columnVisibilityModel, setColumnVisibilityModel] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        return JSON.parse(localStorage.getItem("columnVisibility") || "{}");
      } catch {
        return {};
      }
    }
    return {};
  });
  const [searchText, setSearchText] = useState("");

  // ⚙️ Handlers
  const handleEditRow = (id: number | string) =>
    setRowModesModel((prev) => ({ ...prev, [id]: { mode: GridRowModes.Edit } }));

  const handleDeleteRow = (id: number | string) => setDeleteDialog(Number(id));

  const confirmDelete = () => {
    if (deleteDialog !== null) setRows((prev) => prev.filter((r) => r.id !== deleteDialog));
    setDeleteDialog(null);
  };

  const handleSaveAll = () => {
    setRowModesModel({});
    alert("All changes saved!");
  };

  const handleCancelAll = () => {
    setRowModesModel({});
    alert("Changes canceled!");
  };

  const handleAddColumn = () => {
    if (!newField.trim()) return;
    const field = newField.toLowerCase();
    setNewField("");
    setColumnsState((prev) => {
      if (prev.some((c) => c.field === field)) return prev;
      return [...prev, { field, headerName: newField, width: 150, editable: true }];
    });
  };

  // 🧩 Column setup
  const [columnsState, setColumnsState] = useState<GridColDef[]>([
    { field: "name", headerName: "Name", width: 150, editable: true },
    { field: "email", headerName: "Email", width: 200, editable: true },
    { field: "age", headerName: "Age", width: 100, editable: true, type: "number" },
    { field: "role", headerName: "Role", width: 150, editable: true },
    { field: "department", headerName: "Department", width: 150, editable: true },
    { field: "location", headerName: "Location", width: 150, editable: true },
  ]);

  const columns = useMemo<GridColDef[]>(
    () => [
      ...columnsState,
      {
        field: "actions",
        headerName: "Actions",
        type: "actions",
        width: 90,
        getActions: (params) => [
          <GridActionsCellItem
            key="edit"
            icon={<EditIcon />}
            label="Edit"
            onClick={() => handleEditRow(params.id)}
          />,
          <GridActionsCellItem
            key="delete"
            icon={<DeleteIcon />}
            label="Delete"
            onClick={() => handleDeleteRow(params.id)}
          />,
        ],
      },
    ],
    [columnsState]
  );

  // 🔍 Search filter
  const filtered = useMemo(() => {
    const query = searchText.toLowerCase();
    return rows.filter((row) =>
      Object.values(row).some((val) => String(val).toLowerCase().includes(query))
    );
  }, [rows, searchText]);

  // 💾 Persist visibility
  useEffect(() => {
    try {
      localStorage.setItem("columnVisibility", JSON.stringify(columnVisibilityModel));
    } catch {}
  }, [columnVisibilityModel]);

  // 📥 Import CSV
  interface CsvRow{
    name:string;
    emal:string;
    age:number;
    role:string;
  }
  const handleCSVImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse<CsvRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => {
        const parsed = res.data ;
        const newRows = parsed.map((r, i) => ({ id: i + 1, ...r }));
        setRows(newRows);
      },
    });
  };

  // 📤 Export CSV
  const handleCSVExport = () =>
    {
    const visibleCols = columns.filter(
      (c) => c.field !== "actions" && columnVisibilityModel[c.field] !== false
    );
    const headers = visibleCols.map((c) => c.headerName);
    const fields = visibleCols.map((c) => c.field);
    
    const csv = [headers.join(",")]
    .concat(
      rows.map((r) =>
         fields.map((f) => JSON.stringify(r[f] ?? "")).join(",")
    )
    )
    .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "export.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <ThemeProvider theme={theme}>
      <main style={{ padding: isMobile ? "1rem" : "2rem" }}>
        <Box
          display="flex"
          flexDirection={isMobile ? "column" : "row"}
          alignItems={isMobile ? "flex-start" : "center"}
          justifyContent="space-between"
          gap={isMobile ? 1 : 2}
        >
          <Typography variant="h5">Advanced Table</Typography>
          <Button
            startIcon={darkMode ? <LightMode /> : <DarkMode />}
            onClick={() => setDarkMode(!darkMode)}
            variant="outlined"
            fullWidth={isMobile}
          >
            {darkMode ? "Light Mode" : "Dark Mode"}
          </Button>
        </Box>

        {/* Search & Controls */}
        <Box
          display="flex"
          flexWrap="wrap"
          gap={isMobile ? 1.5 : 2}
          alignItems="center"
          marginTop={isMobile ? 2 : 3}
        >
          <TextField
            label="Search"
            size="small"
            fullWidth={isMobile}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <Button variant="contained" onClick={() => setOpen(true)} fullWidth={isMobile}>
            Manage Columns
          </Button>
          <Button variant="outlined" component="label" fullWidth={isMobile}>
            Import CSV
            <input type="file" accept=".csv" hidden onChange={handleCSVImport} />
          </Button>
          <Button
            variant="outlined"
            color="success"
            onClick={handleCSVExport}
            fullWidth={isMobile}
          >
            Export CSV
          </Button>
        </Box>

        {/* Responsive DataGrid */}
        <Box
          sx={{
            height: isMobile ? 400 : 520,
            width: "100%",
            marginTop: 2,
            overflowX: "auto",
          }}
        >
          <DataGrid
            rows={filtered}
            columns={columns}
            editMode="row"
            rowModesModel={rowModesModel}
            onRowModesModelChange={setRowModesModel}
            slots={{
              toolbar: () => (
                <EditToolbar
                  handleSaveAll={handleSaveAll}
                  handleCancelAll={handleCancelAll}
                />
              ),
            }}
            columnVisibilityModel={columnVisibilityModel}
            onColumnVisibilityModelChange={setColumnVisibilityModel}
            disableRowSelectionOnClick
            pagination
            pageSizeOptions={[5, 10, 25]}
          />
        </Box>

        {/* Manage Columns Modal */}
        <Modal open={open} onClose={() => setOpen(false)}>
          <Box sx={modalStyle}>
            <Typography variant="h6" gutterBottom>
              Manage Columns
            </Typography>
            {columnsState.map((col) => (
              <FormControlLabel
                key={col.field}
                control={
                  <Checkbox
                    checked={(columnVisibilityModel)[col.field] !== false}
                    onChange={(e) =>
                      setColumnVisibilityModel((prev:GridColumnVisibilityModel) => ({
                        ...prev,
                        [col.field]: e.target.checked,
                      }))
                    }
                  />
                }
                label={col.headerName}
              />
            ))}

            <Box mt={2}>
              <TextField
                label="Add new field"
                size="small"
                fullWidth
                value={newField}
                onChange={(e) => setNewField(e.target.value)}
              />
              <Button
                variant="contained"
                fullWidth
                onClick={handleAddColumn}
                sx={{ mt: 1 }}
              >
                Add Column
              </Button>
            </Box>
          </Box>
        </Modal>

        {/* Delete Confirmation */}
        <Dialog open={!!deleteDialog} onClose={() => setDeleteDialog(null)}>
          <DialogTitle>Confirm Delete?</DialogTitle>
          <DialogActions>
            <Button onClick={() => setDeleteDialog(null)}>Cancel</Button>
            <Button color="error" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </main>
    </ThemeProvider>
  );
}
