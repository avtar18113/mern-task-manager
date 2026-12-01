
import dns from 'node:dns';
import dnsPromises from 'node:dns/promises';

const servers = ['1.1.1.1', '1.0.0.1'];

dns.setServers(servers);
dnsPromises.setServers(servers);

console.log('DNS Servers:', dns.getServers());
