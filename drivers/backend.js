// Talks to Supabase. Every rule (trial, payment, owner) is checked on the server, in server/schema.sql.
(() => {
  const sb = supabase.createClient(TAXI_CONFIG.url, TAXI_CONFIG.key);
  const ok = ({ data, error }) => { if (error) throw error; return data; };
  const call = async (name, args) => ok(await sb.rpc(name, args));
  const login = phone => { let d = phone.replace(/\D/g, ''); if (/^639\d{9}$/.test(d)) d = '0' + d.slice(2); if (/^9\d{9}$/.test(d)) d = '0' + d; if (!/^09\d{9}$/.test(d)) throw Error('BAD_PHONE'); return d; };
  const signIn = async (phone, password) => { ok(await sb.auth.signInWithPassword({ email: login(phone) + '@drivers.invalid', password })); };
  window.api = {
    signedIn: async () => !!ok(await sb.auth.getSession()).session,
    signUp: async (phone, password) => { const r = ok(await sb.functions.invoke('sign-up', { body: { phone: login(phone), password } })); if (r.error) throw Error(r.error); await signIn(phone, password); },
    signIn,
    signOut: async () => { await sb.auth.signOut({ scope: 'local' }); },
    changePassword: async password => { ok(await sb.auth.updateUser({ password })); },
    account: () => call('my_account'),
    startTrial: (full_name, invite) => call('start_trial', { full_name, invite }),
    pay: reference => call('submit_payment', { reference }),
    model: () => call('get_model'),
    reports: since => call('get_reports', { since }),
    saveReport: report => call('save_report', { report }),
    ownerList: () => call('owner_list'),
    ownerDecide: (payment, approve) => call('owner_decide', { payment, approve }),
    ownerSettings: (gcash_name, gcash_number, invite_days) => call('owner_settings', { gcash_name, gcash_number, invite_days }),
    ownerExport: () => call('owner_export'),
    askReset: phone => call('ask_password_reset', { mobile: login(phone) }),
    ownerClearReset: target => call('owner_clear_reset', { target }),
    ownerReset: target => call('owner_reset_password', { target }),
  };
})();
