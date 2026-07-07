import psycopg2

def test():
    try:
        conn = psycopg2.connect('postgresql://sandbox:sandbox@127.0.0.1:54540/sandbox')
        cur = conn.cursor()
        cur.execute("SELECT table_name FROM information_schema.tables WHERE table_schema='public'")
        tables = [r[0] for r in cur.fetchall()]
        print("Tables in Sandbox:", tables)
        for t in tables:
            cur.execute(f'SELECT COUNT(*) FROM "{t}"')
            count = cur.fetchone()[0]
            print(f"  {t}: {count} rows")
        cur.close()
        conn.close()
    except Exception as e:
        print("Error:", e)

if __name__ == '__main__':
    test()
