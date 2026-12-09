-- Synthetic sandbox only. Never run on a production database.
INSERT INTO accounts (owner_id,id,name,currency)
VALUES ('local-demo','demo-card','Synthetic demo card','EUR')
ON CONFLICT(owner_id,id) DO NOTHING;
