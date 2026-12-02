import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Box, Typography } from "@mui/material";
import MaleIcon from "@mui/icons-material/Male";
import FemaleIcon from "@mui/icons-material/Female";
import TransgenderIcon from "@mui/icons-material/Transgender";
import { Diagnosis, Gender, Patient } from "../../types";
import patientService from "../../services/patients";

interface Props {
  diagnoses: Diagnosis[];
}

const PatientPage = ({ diagnoses }: Props) => {
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<Patient | null>(null);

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

  const findDiagnosisName = (code: string): string | undefined => {
    return diagnoses.find((d) => d.code === code)?.name;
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

      <Typography variant="h6" sx={{ mb: 1 }}>
        entries
      </Typography>
      {patient.entries.map((entry) => (
        <Box key={entry.id} sx={{ mb: 2 }}>
          <Typography variant="body1">
            {entry.date} <em>{entry.description}</em>
          </Typography>
          {entry.diagnosisCodes && (
            <ul>
              {entry.diagnosisCodes.map((code) => (
                <li key={code}>
                  {code} {findDiagnosisName(code)}
                </li>
              ))}
            </ul>
          )}
        </Box>
      ))}
    </Box>
  );
};

export default PatientPage;
