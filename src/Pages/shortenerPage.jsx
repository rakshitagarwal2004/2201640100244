import * as React from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Container,
  Divider,
  Grid,
  IconButton,
  Link,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import dayjs from "dayjs";
import UrlRow from "../Components/URLrow";
import { LinkService } from "../Services/linkService";
import { Logger } from "../Services/logger";

function originBase() {
  return `${window.location.protocol}//${window.location.host}`;
}

export default function ShortenerPage() {
  const [rows, setRows] = React.useState([
    { url: "", minutes: "", shortcode: "" },
  ]);
  const [results, setResults] = React.useState([]);
  const [toast, setToast] = React.useState("");

  const addRow = () =>
    setRows((r) =>
      r.length < 5 ? [...r, { url: "", minutes: "", shortcode: "" }] : r
    );
  const removeRow = () => setRows((r) => (r.length > 1 ? r.slice(0, -1) : r));
  const updateRow = (i) => (val) =>
    setRows((r) => r.map((x, idx) => (idx === i ? val : x)));

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = rows
      .filter((r) => r.url.trim() !== "")
      .map((r) => ({ url: r.url, minutes: r.minutes, shortcode: r.shortcode }));

    const res = LinkService.createBulk(payload);
    setResults(res);
    if (res.length === 0) setToast("Nothing to shorten");
    else setToast("Processed " + res.length + " item(s)");
  };

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setToast("Copied!");
    } catch {
      setToast("Copy failed");
    }
  };

  React.useEffect(() => {
    Logger.info("Shortener page loaded");
  }, []);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Card>
        <CardHeader
          title="URL Shortener"
          subheader="Create up to 5 short links at once"
        />
        <CardContent>
          <Box component="form" onSubmit={handleSubmit}>
            {rows.map((row, i) => (
              <UrlRow key={i} value={row} onChange={updateRow(i)} index={i} />
            ))}
            <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={addRow}
                disabled={rows.length >= 5}
              >
                Add row
              </Button>
              <Button
                variant="outlined"
                startIcon={<RemoveIcon />}
                onClick={removeRow}
                disabled={rows.length <= 1}
              >
                Remove row
              </Button>
              <Box sx={{ flex: 1 }} />
              <Button type="submit" variant="contained">
                Shorten
              </Button>
            </Box>
          </Box>
          <Divider sx={{ my: 2 }} />
          <Typography variant="h6" sx={{ mb: 1 }}>
            Results
          </Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Status</TableCell>
                <TableCell>Original URL</TableCell>
                <TableCell>Short URL</TableCell>
                <TableCell>Created</TableCell>
                <TableCell>Expires</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {results.map((r, idx) => {
                if (!r.ok) {
                  return (
                    <TableRow key={idx}>
                      <TableCell>❌ Error</TableCell>
                      <TableCell colSpan={5}>{r.error}</TableCell>
                    </TableRow>
                  );
                }
                const shortUrl = `${originBase()}/${r.link.code}`;
                return (
                  <TableRow key={idx}>
                    <TableCell>✅ OK</TableCell>
                    <TableCell
                      sx={{
                        maxWidth: 240,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <Link
                        href={r.link.originalUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {r.link.originalUrl}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/${r.link.code}`}>{shortUrl}</Link>
                    </TableCell>
                    <TableCell>
                      {dayjs(r.link.createdAt).format("YYYY-MM-DD HH:mm")}
                    </TableCell>
                    <TableCell>
                      {dayjs(r.link.expireAt).format("YYYY-MM-DD HH:mm")}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton onClick={() => copy(shortUrl)}>
                        <ContentCopyIcon />
                      </IconButton>
                      <Button size="small" href={`/${r.link.code}`}>
                        Open
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <Box sx={{ mt: 2 }}>
            <Grid container spacing={1}>
              <Grid item>
                <Button href="/stats" variant="outlined">
                  View Statistics
                </Button>
              </Grid>
            </Grid>
          </Box>
        </CardContent>
      </Card>
      <Snackbar
        open={!!toast}
        autoHideDuration={2200}
        onClose={() => setToast("")}
        message={toast}
      />
    </Container>
  );
}
