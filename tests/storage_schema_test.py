import sqlite3
import unittest
from pathlib import Path

class SchemaTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.db.execute("PRAGMA foreign_keys=ON")
        self.db.executescript((Path(__file__).resolve().parents[1] / "migrations/0001_financial_records.sql").read_text())
        self.db.executemany("INSERT INTO accounts VALUES (?,?,?,?)", [("a","card","Demo","EUR"),("b","card","Demo","EUR")])
    def tearDown(self):
        self.db.close()
    def statement(self, owner="a", id="s", fingerprint="a"*64, currency="EUR"):
        self.db.execute("INSERT INTO statements VALUES (?,?,?,?,?,?,?,?)",(owner,"card",id,currency,fingerprint,"2026-11-01","2026-11-30",None))
    def row(self, owner="a", id="r", amount=100, currency="EUR"):
        self.db.execute("INSERT INTO transactions VALUES (?,?,?,?,?,?,?,?,?,?)",(owner,"card","s",id,"2026-11-01","Synthetic",currency,amount,"purchase","row 1"))
    def test_owner_isolation_and_repeat_purchases(self):
        self.statement()
        self.row()
        self.row(id="r2")
        with self.assertRaises(sqlite3.IntegrityError):
            self.row(owner="b")
        self.statement(owner="b")
        self.row(owner="b")
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM transactions WHERE owner_id=?",("a",)).fetchone()[0],2)
    def test_fingerprint_unique_per_account(self):
        self.statement()
        with self.assertRaises(sqlite3.IntegrityError):
            self.statement(id="s2")
    def test_currency_and_amount_constraints(self):
        with self.assertRaises(sqlite3.IntegrityError):
            self.statement(currency="INR")
        self.statement()
        for amount,currency in [(-1,"EUR"),(9007199254740992,"EUR"),(1.5,"EUR"),(100,"USD")]:
            with self.assertRaises(sqlite3.IntegrityError):
                self.row(amount=amount,currency=currency)

if __name__ == "__main__":
    unittest.main()
