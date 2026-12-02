/* Supabase-compatible local adapter for the StoreFlow Pro desktop build. */
(function () {
  const native = window.storeflowNative;
  class QueryBuilder {
    constructor(table) {
      this.query = { table, action: 'select', filters: [], orders: [], columns: '*', single: false, maybe: false, head: false, count: false };
      this._promise = null;
    }
    select(columns = '*', options = {}) {
      this.query.columns = columns || '*';
      this.query.head = options.head === true;
      this.query.count = options.count || false;
      this.query.returning = true;
      return this;
    }
    insert(payload) { this.query.action = 'insert'; this.query.payload = payload; return this; }
    upsert(payload, options = {}) { this.query.action = 'upsert'; this.query.payload = payload; this.query.onConflict = options.onConflict || 'id'; return this; }
    update(payload) { this.query.action = 'update'; this.query.payload = payload; return this; }
    delete() { this.query.action = 'delete'; return this; }
    eq(column, value) { this.query.filters.push(['eq', column, value]); return this; }
    neq(column, value) { this.query.filters.push(['neq', column, value]); return this; }
    gte(column, value) { this.query.filters.push(['gte', column, value]); return this; }
    lte(column, value) { this.query.filters.push(['lte', column, value]); return this; }
    in(column, values) { this.query.filters.push(['in', column, values]); return this; }
    order(column, options = {}) { this.query.orders.push({ column, ascending: options.ascending !== false }); return this; }
    limit(value) { this.query.limit = value; return this; }
    single() { this.query.single = true; return native.query(this.query); }
    maybeSingle() { this.query.maybe = true; return native.query(this.query); }
    then(resolve, reject) {
      if (!this._promise) this._promise = native.query(this.query);
      return this._promise.then(resolve, reject);
    }
    catch(reject) { return this.then(undefined, reject); }
    finally(callback) { return this.then(value => Promise.resolve(callback()).then(() => value), error => Promise.resolve(callback()).then(() => { throw error; })); }
  }
  window.supabase = {
    createClient: function () {
      return {
        from: table => new QueryBuilder(table),
        rpc: (name, args) => native.rpc({ name, args }),
        auth: {
          signInWithPassword: credentials => native.login(credentials),
          signOut: () => native.logout(),
          getSession: () => native.session()
        },
        functions: { invoke: (name, options) => native.createUser(options && options.body || {}) }
      };
    }
  };
})();