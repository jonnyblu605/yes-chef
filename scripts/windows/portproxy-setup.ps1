$ErrorActionPreference = 'Stop'

netsh interface portproxy delete v4tov4 listenport=8530 listenaddress=0.0.0.0
netsh interface portproxy delete v4tov6 listenport=8530 listenaddress=0.0.0.0
netsh interface portproxy add v4tov6 listenport=8530 listenaddress=0.0.0.0 connectport=8530 connectaddress=::1

netsh interface portproxy delete v4tov4 listenport=80 listenaddress=0.0.0.0
netsh interface portproxy delete v4tov6 listenport=80 listenaddress=0.0.0.0
netsh interface portproxy add v4tov6 listenport=80 listenaddress=0.0.0.0 connectport=80 connectaddress=::1

netsh interface portproxy show v4tov6
