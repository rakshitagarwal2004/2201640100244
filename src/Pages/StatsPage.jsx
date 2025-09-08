import * as React from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Chip,
  Container,
  Link,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import dayjs from "dayjs";
import { LinkService } from "../Services/linkService";
import { Logger } from "../Services/logger";

function base() {
  return `${window.location.protocol}//${window.location.host}`;
}

export default function StatsPage() {
  const [links, setLinks] = React.useState([]);

  React.useEffect(() => {
    setLinks(LinkService.list());
    Logger.info("Stats page viewed");
  }, []);

  if (links.length === 0) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Typography variant="h5" sx={{ mb: 2 }}>
          Statistics
        </Typography>
        <Typography>No links yet. Create some on the home page.</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Statistics
      </Typography>
      {links.map((link) => {
        const expired = LinkService.isExpired(link);
        return (
          <Accordion key={link.code} sx={{ mb: 1 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                <Typography sx={{ fontWeight: 600 }}>{link.code}</Typography>
                <Link href={`/${link.code}`}>
                  {base()}/{link.code}
                </Link>
                <Chip label={`Clicks: ${link.totalClicks || 0}`} />
                <Chip
                  label={expired ? "Expired" : "Active"}
                  color={expired ? "default" : "success"}
                />
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Box sx={{ mb: 1 }}>
                <Typography variant="body2">
                  Original:{" "}
                  <Link
                    href={link.originalUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {link.originalUrl}
                  </Link>
                </Typography>
                <Typography variant="body2">
                  Created: {dayjs(link.createdAt).format("YYYY-MM-DD HH:mm")}{" "}
                  &nbsp; | &nbsp; Expires:{" "}
                  {dayjs(link.expireAt).format("YYYY-MM-DD HH:mm")}
                </Typography>
              </Box>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>#</TableCell>
                    <TableCell>Timestamp</TableCell>
                    <TableCell>Source (referrer)</TableCell>
                    <TableCell>Coarse location</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(link.clicks || []).map((c, i) => (
                    <TableRow key={i}>
                      <TableCell>{i + 1}</TableCell>
                      <TableCell>
                        {dayjs(c.ts).format("YYYY-MM-DD HH:mm:ss")}
                      </TableCell>
                      <TableCell>{c.referrer || "direct"}</TableCell>
                      <TableCell>{c.location || "unknown"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </AccordionDetails>
          </Accordion>
        );
      })}
    </Container>
  );
}
