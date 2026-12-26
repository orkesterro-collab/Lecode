"""Exercise generated rules on temporary, loopback-only Apache and Nginx instances."""
import os, socket, subprocess, json, shutil, time, http.client, sys, tempfile
from pathlib import Path
base=Path(__file__).resolve().parent
data=json.loads((base/'redirects.json').read_text())
ids=[(k+'='+n,dest) for k,group in data['query'].items() for n,dest in group.items()]
# Also exercise WordPress aliases, e.g. ?p=471 and ?page_id=553.
ids += [('p='+n,dest) for n,dest in data['query']['page_id'].items()]
ids += [('page_id='+n,dest) for n,dest in data['query']['p'].items()]
cases=[]
def add(source,dest):
    cases.append((source,301,'https://lecode.by'+dest))
for ref,dest in ids:
    add('/?'+ref,dest)
    add('/index.php?'+ref,dest)
    add('/?'+ref+'&utm_source=ref%20source&yclid=test',dest+'?utm_source=ref%20source&yclid=test')
    add('/?utm_campaign=a&'+ref,dest+'?utm_campaign=a')
    add('/?x=a%26b&'+ref+'&utm_term=%D0%B0+%2B',dest+'?x=a%26b&utm_term=%D0%B0+%2B')
for src,dest in data['paths'].items():
    add(src,dest)
    add(src[:-1],dest)
    add(src+'?utm_source=t%2Ft',dest+'?utm_source=t%2Ft')
for src in ['/?p=99999999','/?page_id=999999','/?cat=999999','/?p=abc','/?p=','/index.php?p=999999','/?p=553&page_id=471','/?p=553&x=1&p=576','/no-such-page/']:
    cases.append((src,404,None))
for src in ['/','/?utm_source=test','/attestatsiya/','/attestatsiya/?p=553','/?notp=553','/?utm_campaign=p%3D553']:
    cases.append((src,200,None))
add('/index.php?utm_source=sample','/?utm_source=sample')
add('/?page_id=2221&preview=true',data['query']['page_id']['2221']+'?preview=true')
environ=os.environ.copy()
tools=base/'tools/root/usr'
if tools.is_dir(): environ['LD_LIBRARY_PATH']=str(tools/'lib/x86_64-linux-gnu')
else: tools=Path('/usr')
def test(app):
    with tempfile.TemporaryDirectory(dir=base) as directory:
        d=Path(directory); root=d/'www'; (root/'attestatsiya').mkdir(parents=True)
        for name in ['index.html','attestatsiya/index.html']:(root/name).write_text('ok')
        with socket.socket() as s:s.bind(('127.0.0.1',0)); port=s.getsockname()[1]
        if app=='apache2':
            shutil.copy(base/'.htaccess',root/'.htaccess')
            config=f"""ServerRoot "{d}"
ServerName localhost
PidFile "{d}/apache.pid"
DefaultRuntimeDir "{d}"
ErrorLog "{d}/error.log"
Listen 127.0.0.1:{port}
LoadModule mpm_event_module "{tools}/lib/apache2/modules/mod_mpm_event.so"
LoadModule authz_core_module "{tools}/lib/apache2/modules/mod_authz_core.so"
LoadModule dir_module "{tools}/lib/apache2/modules/mod_dir.so"
LoadModule rewrite_module "{tools}/lib/apache2/modules/mod_rewrite.so"
<Directory "/">
    AllowOverride None
</Directory>
DocumentRoot "{root}"
<Directory "{root}">
    Require all granted
    AllowOverride FileInfo
    Options FollowSymLinks
    DirectoryIndex index.html
</Directory>
"""
            cmd=[str(tools/'sbin/apache2'),'-DFOREGROUND','-f',str(d/'server.conf')]
        else:
            config=f"""daemon off;
pid {d}/nginx.pid;
error_log {d}/error.log;
events {{ worker_connections 64; }}
http {{
    client_body_temp_path {d}/client;
    proxy_temp_path {d}/proxy;
    fastcgi_temp_path {d}/fastcgi;
    uwsgi_temp_path {d}/uwsgi;
    scgi_temp_path {d}/scgi;
    access_log off;
    include {base}/nginx-http.conf;
    server {{
        listen 127.0.0.1:{port};
        root {root};
        index index.html;
        include {base}/nginx-server.conf;
        location / {{ try_files $uri $uri/ =404; }}
    }}
}}
"""
            cmd=[str(tools/'sbin/nginx'),'-p',directory,'-e',str(d/'error.log'),'-c',str(d/'server.conf')]
        (d/'server.conf').write_text(config)
        subprocess.run(cmd+['-t'],env=environ,check=True)
        server=subprocess.Popen(cmd,env=environ)
        try:
            for j in range(80):
                try:
                    with socket.create_connection(('127.0.0.1',port),timeout=1):break
                except OSError: time.sleep(.05)
            errors=0
            for src,expect,where in cases:
                con=http.client.HTTPConnection('127.0.0.1',port,timeout=3)
                con.request('GET',src)
                resp=con.getresponse()
                got=(resp.status,resp.getheader('Location'))
                if got!=(expect,where):
                    if errors<6: print('Mismatch',src,got,expect,where)
                    errors+=1
                resp.read()
                con.close()
            print(app,len(cases),'tests;',errors,'failed')
            return not errors
        finally:
            server.terminate()
            server.wait()
            if (d/'error.log').exists(): print((d/'error.log').read_text()[:600])
sys.exit(not all([test('apache2'),test('nginx')]))
