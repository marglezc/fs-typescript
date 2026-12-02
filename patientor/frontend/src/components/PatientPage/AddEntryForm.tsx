import { SyntheticEvent, useState } from "react";
import {
  Alert,
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { Diagnosis, EntryWithoutId, HealthCheckRating } from "../../types";

interface Props {
  diagnoses: Diagnosis[];
  onSubmit: (values: EntryWithoutId) => Promise<void>;
  onCancel: () => void;
  error?: string;
}

type EntryType = "HealthCheck" | "Hospital" | "OccupationalHealthcare";

const AddEntryForm = ({ onSubmit, onCancel, error }: Props) => {
  const [entryType, setEntryType] = useState<EntryType>("HealthCheck");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [specialist, setSpecialist] = useState("");
  const [diagnosisCodes, setDiagnosisCodes] = useState("");
  const [healthCheckRating, setHealthCheckRating] = useState("0");
  const [dischargeDate, setDischargeDate] = useState("");
  const [dischargeCriteria, setDischargeCriteria] = useState("");
  const [employerName, setEmployerName] = useState("");
  const [sickLeaveStart, setSickLeaveStart] = useState("");
  const [sickLeaveEnd, setSickLeaveEnd] = useState("");

  const handleSubmit = async (event: SyntheticEvent) => {
    event.preventDefault();
    const codes = diagnosisCodes
      .split(",")
      .map((c) => c.trim())
      .filter((c) => c.length > 0);
    const base = {
      description,
      date,
      specialist,
      ...(codes.length > 0 ? { diagnosisCodes: codes } : {}),
    };

    if (entryType === "HealthCheck") {
      await onSubmit({
        ...base,
        type: "HealthCheck",
        healthCheckRating: Number(healthCheckRating) as HealthCheckRating,
      });
    } else if (entryType === "Hospital") {
      await onSubmit({
        ...base,
        type: "Hospital",
        discharge: { date: dischargeDate, criteria: dischargeCriteria },
      });
    } else {
      await onSubmit({
        ...base,
        type: "OccupationalHealthcare",
        employerName,
        ...(sickLeaveStart && sickLeaveEnd
          ? { sickLeave: { startDate: sickLeaveStart, endDate: sickLeaveEnd } }
          : {}),
      });
    }
  };

  return (
    <Box sx={{ border: "1px dashed #666", borderRadius: 1, p: 2, mb: 2 }}>
      <Typography variant="h6" sx={{ mb: 1.5 }}>
        New {entryType} entry
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <form onSubmit={handleSubmit}>
        <FormControl fullWidth sx={{ mb: 2 }}>
          <InputLabel id="entry-type-label">Entry type</InputLabel>
          <Select
            labelId="entry-type-label"
            label="Entry type"
            value={entryType}
            onChange={(e) => setEntryType(e.target.value as EntryType)}
          >
            <MenuItem value="HealthCheck">HealthCheck</MenuItem>
            <MenuItem value="Hospital">Hospital</MenuItem>
            <MenuItem value="OccupationalHealthcare">
              OccupationalHealthcare
            </MenuItem>
          </Select>
        </FormControl>
        <TextField
          label="Description"
          fullWidth
          value={description}
          onChange={({ target }) => setDescription(target.value)}
          sx={{ mb: 2 }}
        />
        <TextField
          label="Date"
          fullWidth
          value={date}
          onChange={({ target }) => setDate(target.value)}
          sx={{ mb: 2 }}
        />
        <TextField
          label="Specialist"
          fullWidth
          value={specialist}
          onChange={({ target }) => setSpecialist(target.value)}
          sx={{ mb: 2 }}
        />
        <TextField
          label="Diagnosis codes"
          fullWidth
          value={diagnosisCodes}
          onChange={({ target }) => setDiagnosisCodes(target.value)}
          sx={{ mb: 2 }}
        />
        {entryType === "HealthCheck" && (
          <TextField
            label="Healthcheck rating"
            fullWidth
            value={healthCheckRating}
            onChange={({ target }) => setHealthCheckRating(target.value)}
            sx={{ mb: 2 }}
          />
        )}
        {entryType === "Hospital" && (
          <>
            <TextField
              label="Discharge date"
              fullWidth
              value={dischargeDate}
              onChange={({ target }) => setDischargeDate(target.value)}
              sx={{ mb: 2 }}
            />
            <TextField
              label="Discharge criteria"
              fullWidth
              value={dischargeCriteria}
              onChange={({ target }) => setDischargeCriteria(target.value)}
              sx={{ mb: 2 }}
            />
          </>
        )}
        {entryType === "OccupationalHealthcare" && (
          <>
            <TextField
              label="Employer name"
              fullWidth
              value={employerName}
              onChange={({ target }) => setEmployerName(target.value)}
              sx={{ mb: 2 }}
            />
            <TextField
              label="Sick leave start date"
              fullWidth
              value={sickLeaveStart}
              onChange={({ target }) => setSickLeaveStart(target.value)}
              sx={{ mb: 2 }}
            />
            <TextField
              label="Sick leave end date"
              fullWidth
              value={sickLeaveEnd}
              onChange={({ target }) => setSickLeaveEnd(target.value)}
              sx={{ mb: 2 }}
            />
          </>
        )}
        <Box sx={{ display: "flex", justifyContent: "space-between" }}>
          <Button variant="contained" color="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" variant="contained">
            Add
          </Button>
        </Box>
      </form>
    </Box>
  );
};

export default AddEntryForm;
