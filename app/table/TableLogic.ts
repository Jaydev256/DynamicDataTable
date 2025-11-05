
"use client";
import * as React from "react";
import { GridColDef,GridSortModel } from "@mui/x-data-grid";




export const columns: GridColDef[] = [
  { field: "name", headerName: "Name", width: 150 },
  { field: "email", headerName: "Email", width: 200 },
  { field: "Age", headerName: "Age", width: 100, type: "number" },
  { field: "Role", headerName: "Role", width: 150 },
];
export const rows = [
  { id: 1, name: "John Snow", email: "johnsnow@gmail.com", Age: 28, Role: "Admin" },
  { id: 2, name: "Arya Stark", email: "arya@gmail.com", Age: 22, Role: "User" },
  { id: 3, name: "Sansa Stark", email: "sansa@gmail.com", Age: 25, Role: "Manager" },
];

export function useTableLogic()
{
    const[sortModel,setSortModel]=React.useState<GridSortModel>([
        {field:"name",sort:"asc"},
    ]);

    const[searchText,setSearchText]=React.useState("");
    const[filteredRows,setFilteredRows]=React.useState(rows);


    //search functionality
    const handleSearch=(value:string)=>
    {
        setSearchText(value);
        const filtered=rows.filter((row)=>
            Object.values(row).some((field)=>
                String(field).toLowerCase().includes(value.toLowerCase())
        )
    );
    setFilteredRows(filtered);
    };
    const handleSortChange=(model:GridSortModel)=>{
        console.log("Sorting change",model);
        setSortModel;
    };



    return {
        sortModel,
        setSortModel,
        searchText,
        filteredRows,
        handleSearch,
        handleSortChange,
    };
}



