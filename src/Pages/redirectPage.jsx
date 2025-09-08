import * as React from "react";
import { useParams, Link as RouterLink } from "react-router-dom";
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  CircularProgress,
  Container,
  Link,
  Typography,
} from "@mui/material";
import { LinkService } from "../Services/linkService";
import { Logger } from "../Services/logger";

function coarseLocation() {
  // Coarse, no external APIs: timezone + language is acceptable for the brief
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UnknownTZ";
  const lang = navigator.language || "und";
  return `${tz} (${lang})`;
}

export default function RedirectPage() {
  const { code } = useParams();
  const [state, setState] = React.useState({ status: "checking", message: "" });

  React.useEffect(() => {
    const link = LinkService.findByCode(code);
    if (!link) {
      Logger.warn("Redirect failed: not found", { code });
      setState({ status: "error", message: "Short URL not found." });
      return;
    }
    if (LinkService.isExpired(link)) {
      Logger.warn("Redirect blocked: expired", { code });
      setState({ status: "error", message: "This short URL has expired." });
      return;
    }

    // Record click then redirect
    const ref = document.referrer || "direct";
    LinkService.recordClick(code, {
      referrer: ref,
      location: coarseLocation(),
    });
    setState({ status: "redirecting", message: "" });
    window.location.replace(link.originalUrl);
  }, [code]);

  if (state.status === "checking" || state.status === "redirecting") {
    return (
      <Container maxWidth="sm" sx={{ py: 6, textAlign: "center" }}>
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>
          {state.status === "checking" ? "Validating link…" : "Redirecting…"}
        </Typography>
      </Container>
    );
  }

  // Error
  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Alert severity="error">
        <AlertTitle>Unable to redirect</AlertTitle>
        {state.message}
        <Box sx={{ mt: 2 }}>
          <Button variant="outlined" component={RouterLink} to="/">
            Go to Shortener
          </Button>
          <Button
            sx={{ ml: 1 }}
            variant="text"
            component={RouterLink}
            to="/stats"
          >
            View Statistics
          </Button>
        </Box>
      </Alert>
    </Container>
  );
}
