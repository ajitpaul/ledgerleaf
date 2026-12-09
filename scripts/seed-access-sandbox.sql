-- Dedicated synthetic staging database only.
INSERT INTO accounts (owner_id,id,name,currency) VALUES ('access-demo','demo-card','Synthetic demo card','EUR') ON CONFLICT(owner_id,id) DO NOTHING;
