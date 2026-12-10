"use strict";

const { AsyncLocalStorage } = require("node:async_hooks");
const path = require("node:path");
const { Pool, types } = require("pg");

module.exports = function connectPostgres(connectionString) {
    const url = new URL(connectionString);
    if (url.hostname.endsWith(".pooler.supabase.com") || /^db\.[a-z0-9]+\.supabase\.co$/.test(url.hostname)) {
        url.searchParams.set("sslmode", "verify-full");
        url.searchParams.set("sslrootcert", path.join(__dirname, "supabase-root-ca.crt"));
    }
    const pool = new Pool({
        connectionString: url.toString(), max: 4, connectionTimeoutMillis: 10000,
        onConnect: client => client.query("SET search_path TO qmyy"),
    });
    pool.on("error", error => console.error("PostgreSQL connection error:", error.code || error.name));
    const transactionClient = new AsyncLocalStorage();
    types.setTypeParser(20, value => Number(value));

    function query(sql, params) {
        return (transactionClient.getStore() || pool).query(sql, params);
    }

    function prepare(sql) {
        const names = [];
        let position = 0;
        const statement = sql
            .replace(/\bIS \?/g, "IS NOT DISTINCT FROM ?")
            .replace(/@([a-z_]+)|\?/gi, (_, name) => {
                if (name) names.push(name);
                return "$" + ++position;
            })
            .replace(/\bCURRENT_TIMESTAMP\b/g, "to_char(CURRENT_TIMESTAMP AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS')");

        function runQuery(args) {
            return query(statement, names.length ? names.map(name => args[0][name]) : args);
        }

        return {
            get: async (...args) => (await runQuery(args)).rows[0],
            all: async (...args) => (await runQuery(args)).rows,
            run: async (...args) => ({ changes: (await runQuery(args)).rowCount }),
        };
    }

    function transaction(callback) {
        const execute = async (...args) => {
            const client = await pool.connect();
            try {
                await client.query("BEGIN");
                // Match SQLite's single-writer transactions for booking and check-in.
                await client.query("SELECT pg_advisory_xact_lock(91391800)");
                const result = await transactionClient.run(client, () => callback(...args));
                await client.query("COMMIT");
                return result;
            } catch (error) {
                await client.query("ROLLBACK");
                throw error;
            } finally {
                client.release();
            }
        };
        execute.immediate = execute;
        return execute;
    }

    return { prepare, exec: sql => query(sql), transaction, isPostgres: true };
};
