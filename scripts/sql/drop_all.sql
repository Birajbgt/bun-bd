-- This script drops all tables in the database as of 2 Aug 2025.
-- Use with caution as it will remove all data.
DROP TABLE IF EXISTS
    admins,
    agencies,
    agents,
    auth_codes,
    migrations,
    pnr_baggagedetails,
    pnr_flight_details,
    pnr_contact_details,
    pnr_passengers,
    pnr_price
    pnr_taxes,
    pnrs,
    ticket
    users
CASCADE;
