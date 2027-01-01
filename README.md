# CDO taxi heatmap

A map for taxi drivers in Cagayan de Oro, Philippines. It estimates which areas are busy by day and hour, and suggests where to go next.

- `index.html`: the page
- `model.js`: demand estimates, day patterns, listed arrivals, events and flood-prone roads
- `geo.js`: map shapes (boundaries: NAMRIA, PSA via OCHA)
- `phone-storage.js`: saves a driver's own reports on their phone

Demand numbers are estimates, not live passenger counts. Reports, answers, arrivals and events that a driver adds stay on that driver's phone and are not shared with others.

`drivers/` is the separate subscription version for drivers, with accounts kept in Supabase.
