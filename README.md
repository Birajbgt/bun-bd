# GoTravel Backend

## Setup

1. Start Postgres (Docker compose in this repo can be used)
2. Copy `.env.example` to `.env`

```bash
pnpm start:dev
```

## Support Ticket System

### Users & Agents
*   Can create new support tickets.
*   Can send and receive messages for their own tickets.
*   Can view a list of their own tickets.

### Super Admins
*   Can view all tickets and conversations.
*   Can assign any ticket to a Sub-Admin.
*   Can change the status of any ticket.
*   Cannot reply to messages unless the ticket is directly assigned to them.

### Assigned Sub-Admins
*   Can view and reply to messages on tickets assigned to them.
*   Can update the status of their assigned tickets (e.g., Open, Resolved).
*   Can re-assign their tickets to another Sub-Admin.

### Unassigned Sub-Admins
*   Cannot see or interact with tickets that are not assigned to them.


## Terms

- **BFM** – Bargain Finder Max
- **LFS** – Low Fare Search
