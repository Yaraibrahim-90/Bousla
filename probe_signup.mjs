const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const s = await fetch(`${SB}/auth/v1/settings`,{headers:{apikey:K}});
const js = await s.json();
console.log('disable_signup', js.disable_signup, 'mailer_autoconfirm', js.mailer_autoconfirm, 'email', JSON.stringify(js.external?.email));
