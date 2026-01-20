const pool = require('../config/db');

// Get All Projects (Dropdown & List)
const getProjects = async (req, res) => {
    try {
        // Ambil yang aktif saja untuk dropdown user, atau semua untuk admin
        const { status } = req.query;
        let query = "SELECT * FROM projects";
        if (status) query += ` WHERE status = '${status}'`;
        query += " ORDER BY project_code ASC";
        
        const result = await pool.query(query);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create Project
const createProject = async (req, res) => {
    const { project_code, project_name, description } = req.body;
    try {
        await pool.query(
            "INSERT INTO projects (project_code, project_name, description) VALUES ($1, $2, $3)",
            [project_code, project_name, description]
        );
        res.status(201).json({ message: "Project created successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update Project
const updateProject = async (req, res) => {
    const { id } = req.params;
    const { project_code, project_name, description, status } = req.body;
    try {
        await pool.query(
            "UPDATE projects SET project_code=$1, project_name=$2, description=$3, status=$4 WHERE id=$5",
            [project_code, project_name, description, status, id]
        );
        res.json({ message: "Project updated" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete Project
const deleteProject = async (req, res) => {
    try {
        await pool.query("DELETE FROM projects WHERE id = $1", [req.params.id]);
        res.json({ message: "Project deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getProjects, createProject, updateProject, deleteProject };