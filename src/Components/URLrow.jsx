import * as React from "react";
import { Grid, TextField } from "@mui/material";

export default function UrlRow({ value, onChange, index }) {
  const handle = (key) => (e) => onChange({ ...value, [key]: e.target.value });

  return (
    <Grid container spacing={2} sx={{ mb: 1 }}>
      <Grid item xs={12} md={6}>
        <TextField
          required
          fullWidth
          label={`Original URL #${index + 1}`}
          placeholder="https://example.com/page"
          value={value.url}
          onChange={handle("url")}
        />
      </Grid>
      <Grid item xs={6} md={3}>
        <TextField
          fullWidth
          label="Validity (minutes)"
          type="number"
          inputProps={{ min: 1 }}
          value={value.minutes}
          onChange={handle("minutes")}
          helperText="Default 30 if empty"
        />
      </Grid>
      <Grid item xs={6} md={3}>
        <TextField
          fullWidth
          label="Preferred shortcode"
          placeholder="my-code"
          value={value.shortcode}
          onChange={handle("shortcode")}
          helperText="4–20 chars, a–Z, 0–9, _ -"
        />
      </Grid>
    </Grid>
  );
}
