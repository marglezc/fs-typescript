import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { Box, Button, Typography } from "@mui/material";
import MaleIcon from "@mui/icons-material/Male";
import FemaleIcon from "@mui/icons-material/Female";
import TransgenderIcon from "@mui/icons-material/Transgender";
import { Diagnosis, EntryWithoutId, Gender, Patient } from "../../types";
import patientService from "../../services/patients";
import EntryDetails from "./EntryDetails";
import AddEntryForm from "./AddEntryForm";

interface Props {
  diagnoses: Diagnosis[];
}

interface ZodIssue {
  message: string;
}

const isZodErrorResponse = (data: unknown): data is { error: ZodIssue[] } => {
  if (!data || typeof data !== "object" || !("error" in data)) {
    return false;
  }
  const { error } = data;
  return (
    Array.isArray(error) &&
    error.every(
      (issue) =>
        typeof issue === "object" &&
        issue !== null &&
        "message" in issue &&
        typeof issue.message === "string"
    )
  );
};

const PatientPage = ({ diagnoses }: Props) => {
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!id) return;
    const fetchPatient = async () => {
      const data = await patientService.getById(id);
      setPatient(data);
    };
    void fetchPatient();
  }, [id]);

  if (!patient) {
    return null;
  }

  const genderIcon = () => {
    switch (patient.gender) {
      case Gender.Male:
        return <MaleIcon />;
      case Gender.Female:
        return <FemaleIcon />;
      default:
        return <TransgenderIcon />;
    }
  };

  const submitNewEntry = async (values: EntryWithoutId) => {
    try {
      const addedEntry = await patientService.addEntry(patient.id, values);
      setPatient({
        ...patient,
        entries: patient.entries.concat(addedEntry),
      });
      setShowForm(false);
      setError(undefined);
    } catch (e: unknown) {
      if (axios.isAxiosError(e)) {
        const data: unknown = e.response?.data;
        if (typeof data === "string") {
          setError(data.replace("Something went wrong. Error: ", ""));
        } else if (isZodErrorResponse(data)) {
          setError(data.error.map((issue) => issue.message).join("; "));
        } else {
          setError("Unrecognized axios error");
        }
      } else {
        setError("Unknown error");
      }
    }
  };

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
        {patient.name} {genderIcon()}
      </Typography>
      <Typography variant="body1">ssn: {patient.ssn}</Typography>
      <Typography variant="body1" sx={{ mb: 2 }}>
        occupation: {patient.occupation}
      </Typography>

      {showForm ? (
        <AddEntryForm
          diagnoses={diagnoses}
          onSubmit={submitNewEntry}
          onCancel={() => {
            setShowForm(false);
            setError(undefined);
          }}
          error={error}
        />
      ) : (
        <Button
          variant="contained"
          sx={{ mb: 2 }}
          onClick={() => setShowForm(true)}
        >
          Add New Entry
        </Button>
      )}

      <Typography variant="h6" sx={{ mb: 1 }}>
        entries
      </Typography>
      {patient.entries.map((entry) => (
        <EntryDetails key={entry.id} entry={entry} diagnoses={diagnoses} />
      ))}
    </Box>
  );
};

export default PatientPage;
