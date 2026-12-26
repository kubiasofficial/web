// Existing OAuth routes remain unchanged. Resume only a login initiated by the pairing page.
(()=>{try{const key='dbdHubPairReturnV1',raw=sessionStorage.getItem(key);if(!raw)return;sessionStorage.removeItem(key);const data=JSON.parse(raw);
 if(!data||typeof data.id!=='string'||!/^[A-Za-z0-9_-]{42}[AEIMQUYcgkosw048]$/.test(data.id)||!Number.isFinite(data.expires)||data.expires<Date.now())return;
 if(location.pathname!=='/'||location.search||location.hash&&location.hash!=='#')return;
 location.replace('/dbd-hub-pair.html?request='+encodeURIComponent(data.id));}catch{}})();
