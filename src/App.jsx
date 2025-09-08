import * as React from "react";
import { Routes, Route, Link as RouterLink } from "react-router-dom";
import {
  AppBar,
  Box,
  Button,
  Container,
  CssBaseline,
  Toolbar,
  Typography,
} from "@mui/material";
import ShortenerPage from "./Pages/shortenerPage";
import StatsPage from "./Pages/StatsPage";
import RedirectPage from "./Pages/redirectPage";
import { Logger } from "./Services/logger";

export default function App() {
  React.useEffect(() => {
    Logger.info("App mounted");
  }, []);
  return (
    <>
      <CssBaseline />
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            AffordMed(2201640100244) • URL Shortener
          </Typography>
          <Button color="inherit" component={RouterLink} to="/">
            Shorten
          </Button>
          <Button color="inherit" component={RouterLink} to="/stats">
            Statistics
          </Button>
        </Toolbar>
      </AppBar>
      <Box component="main">
        <Container maxWidth={false} disableGutters>
          <Routes>
            <Route path="/" element={<ShortenerPage />} />
            <Route path="/stats" element={<StatsPage />} />
            <Route path="/:code" element={<RedirectPage />} />
          </Routes>
        </Container>
      </Box>
    </>
  );
}
