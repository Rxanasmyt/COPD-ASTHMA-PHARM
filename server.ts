import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("pharmacy_care.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    hn TEXT NOT NULL,
    clinic TEXT NOT NULL,
    visit_type TEXT NOT NULL,
    has_exacerbation INTEGER DEFAULT 0,
    exacerbation_6m INTEGER DEFAULT 0,
    drps TEXT,
    controllers TEXT,
    reliever TEXT,
    remaining_meds TEXT,
    technique_assessment TEXT,
    adherence INTEGER,
    notes TEXT,
    next_appointment DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Migration: Add next_appointment if it doesn't exist
try {
  db.prepare("SELECT next_appointment FROM records LIMIT 1").get();
} catch (e) {
  console.log("Adding next_appointment column...");
  db.exec("ALTER TABLE records ADD COLUMN next_appointment DATE");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/records", (req, res) => {
    try {
      const records = db.prepare("SELECT * FROM records ORDER BY created_at DESC").all();
      res.json(records.map(r => ({
        ...r,
        drps: JSON.parse(r.drps || "{}"),
        controllers: JSON.parse(r.controllers || "[]"),
        reliever: JSON.parse(r.reliever || "{}"),
        remaining_meds: JSON.parse(r.remaining_meds || "[]"),
        technique_assessment: JSON.parse(r.technique_assessment || "{}")
      })));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch records" });
    }
  });

  app.post("/api/records", (req, res) => {
    try {
      const data = req.body;
      const stmt = db.prepare(`
        INSERT INTO records (
          hn, clinic, visit_type, has_exacerbation, exacerbation_6m, 
          drps, controllers, reliever, remaining_meds, technique_assessment, 
          adherence, notes, next_appointment
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        data.hn,
        data.clinic,
        data.visit_type,
        data.has_exacerbation ? 1 : 0,
        data.exacerbation_6m || 0,
        JSON.stringify(data.drps),
        JSON.stringify(data.controllers),
        JSON.stringify(data.reliever),
        JSON.stringify(data.remaining_meds),
        JSON.stringify(data.technique_assessment),
        data.adherence,
        data.notes,
        data.next_appointment || null
      );

      res.status(201).json({ message: "Record saved successfully" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to save record" });
    }
  });

  app.put("/api/records/:id", (req, res) => {
    try {
      const { id } = req.params;
      const data = req.body;
      const stmt = db.prepare(`
        UPDATE records SET 
          hn = ?, clinic = ?, visit_type = ?, has_exacerbation = ?, exacerbation_6m = ?, 
          drps = ?, controllers = ?, reliever = ?, remaining_meds = ?, technique_assessment = ?, 
          adherence = ?, notes = ?, next_appointment = ?
        WHERE id = ?
      `);

      stmt.run(
        data.hn,
        data.clinic,
        data.visit_type,
        data.has_exacerbation ? 1 : 0,
        data.exacerbation_6m || 0,
        JSON.stringify(data.drps),
        JSON.stringify(data.controllers),
        JSON.stringify(data.reliever),
        JSON.stringify(data.remaining_meds),
        JSON.stringify(data.technique_assessment),
        data.adherence,
        data.notes,
        data.next_appointment || null,
        id
      );

      res.json({ message: "Record updated successfully" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to update record" });
    }
  });

  app.delete("/api/records/:id", (req, res) => {
    try {
      const { id } = req.params;
      db.prepare("DELETE FROM records WHERE id = ?").run(id);
      res.json({ message: "Record deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete record" });
    }
  });

  app.get("/api/stats", (req, res) => {
    try {
      const totalRecords = db.prepare("SELECT COUNT(*) as count FROM records").get().count;
      
      const asthmaICS = db.prepare(`
        SELECT COUNT(*) as count FROM records 
        WHERE clinic = 'Asthma' AND controllers LIKE '%Budesonide%' OR controllers LIKE '%Seretide%' OR controllers LIKE '%Symbicort%'
      `).get().count;
      
      const totalAsthma = db.prepare("SELECT COUNT(*) as count FROM records WHERE clinic = 'Asthma'").get().count;

      const copdGuideline = db.prepare(`
        SELECT COUNT(*) as count FROM records 
        WHERE clinic = 'COPD' AND (controllers LIKE '%Anoro%' OR controllers LIKE '%Symbicort%' OR controllers LIKE '%Seretide%')
      `).get().count;
      
      const totalCOPD = db.prepare("SELECT COUNT(*) as count FROM records WHERE clinic = 'COPD'").get().count;

      const exacerbations = db.prepare(`
        SELECT 
          SUM(CASE WHEN clinic = 'COPD' AND has_exacerbation = 1 THEN 1 ELSE 0 END) as copd,
          SUM(CASE WHEN clinic = 'Asthma' AND has_exacerbation = 1 THEN 1 ELSE 0 END) as asthma
        FROM records
      `).get();

      const techniquePass = db.prepare(`
        SELECT 
          SUM(CASE WHEN technique_assessment LIKE '%"mdi":true%' OR technique_assessment LIKE '%"dpi":true%' THEN 1 ELSE 0 END) as pass,
          COUNT(*) as total
        FROM records
      `).get();

      res.json({
        totalRecords,
        asthmaICS: totalAsthma > 0 ? (asthmaICS / totalAsthma) * 100 : 0,
        copdGuideline: totalCOPD > 0 ? (copdGuideline / totalCOPD) * 100 : 0,
        exacerbationRates: {
          copd: totalCOPD > 0 ? (exacerbations.copd / totalCOPD) * 100 : 0,
          asthma: totalAsthma > 0 ? (exacerbations.asthma / totalAsthma) * 100 : 0,
          total: totalRecords > 0 ? ((exacerbations.copd + exacerbations.asthma) / totalRecords) * 100 : 0
        },
        techniquePassRate: techniquePass.total > 0 ? (techniquePass.pass / techniquePass.total) * 100 : 0
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
