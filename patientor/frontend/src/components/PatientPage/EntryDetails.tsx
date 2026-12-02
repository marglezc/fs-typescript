import { Box, Typography } from "@mui/material";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import WorkIcon from "@mui/icons-material/Work";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import FavoriteIcon from "@mui/icons-material/Favorite";
import { Diagnosis, Entry, HealthCheckRating } from "../../types";

interface Props {
  entry: Entry;
  diagnoses: Diagnosis[];
}

const assertNever = (value: never): never => {
  throw new Error(
    `Unhandled discriminated union member: ${JSON.stringify(value)}`
  );
};

const ratingColor = (rating: HealthCheckRating): string => {
  switch (rating) {
    case HealthCheckRating.Healthy:
      return "green";
    case HealthCheckRating.LowRisk:
      return "gold";
    case HealthCheckRating.HighRisk:
      return "orange";
    case HealthCheckRating.CriticalRisk:
      return "red";
    default:
      return assertNever(rating);
  }
};

const EntryDetails = ({ entry, diagnoses }: Props) => {
  const findDiagnosisName = (code: string): string | undefined => {
    return diagnoses.find((d) => d.code === code)?.name;
  };

  const renderDetails = () => {
    switch (entry.type) {
      case "HealthCheck":
        return (
          <Box sx={{ mt: 0.5 }}>
            <FavoriteIcon sx={{ color: ratingColor(entry.healthCheckRating) }} />
          </Box>
        );
      case "Hospital":
        return (
          <Box sx={{ mt: 0.5 }}>
            <Typography variant="body2">
              discharge: {entry.discharge.date} — {entry.discharge.criteria}
            </Typography>
          </Box>
        );
      case "OccupationalHealthcare":
        return (
          <Box sx={{ mt: 0.5 }}>
            <Typography variant="body2">
              employer: {entry.employerName}
            </Typography>
            {entry.sickLeave && (
              <Typography variant="body2">
                sick leave: {entry.sickLeave.startDate} to{" "}
                {entry.sickLeave.endDate}
              </Typography>
            )}
          </Box>
        );
      default:
        return assertNever(entry);
    }
  };

  const renderIcon = () => {
    switch (entry.type) {
      case "HealthCheck":
        return <MedicalServicesIcon fontSize="small" sx={{ ml: 1 }} />;
      case "Hospital":
        return <LocalHospitalIcon fontSize="small" sx={{ ml: 1 }} />;
      case "OccupationalHealthcare":
        return (
          <>
            <WorkIcon fontSize="small" sx={{ ml: 1, mr: 0.5 }} />
            <span>{entry.employerName}</span>
          </>
        );
      default:
        return assertNever(entry);
    }
  };

  return (
    <Box
      sx={{
        border: "1px solid #ccc",
        borderRadius: 1,
        p: 1.5,
        mb: 1.5,
      }}
    >
      <Typography variant="body1" sx={{ display: "flex", alignItems: "center" }}>
        <strong>{entry.date}</strong>
        {renderIcon()}
      </Typography>
      <Typography variant="body2" sx={{ fontStyle: "italic", mt: 0.5 }}>
        {entry.description}
      </Typography>
      {entry.diagnosisCodes && entry.diagnosisCodes.length > 0 && (
        <ul>
          {entry.diagnosisCodes.map((code) => (
            <li key={code}>
              {code} {findDiagnosisName(code)}
            </li>
          ))}
        </ul>
      )}
      {renderDetails()}
      <Typography variant="body2" sx={{ mt: 0.5 }}>
        diagnose by {entry.specialist}
      </Typography>
    </Box>
  );
};

export default EntryDetails;
