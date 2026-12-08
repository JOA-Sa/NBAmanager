const teams=`BOS Boston Celtics
BKN Brooklyn Nets
NYK New York Knicks
PHI Philadelphia 76ers
TOR Toronto Raptors
CHI Chicago Bulls
CLE Cleveland Cavaliers
DET Detroit Pistons
IND Indiana Pacers
MIL Milwaukee Bucks
ATL Atlanta Hawks
CHA Charlotte Hornets
MIA Miami Heat
ORL Orlando Magic
WAS Washington Wizards
DEN Denver Nuggets
MIN Minnesota Timberwolves
OKC Oklahoma City Thunder
POR Portland Trail Blazers
UTA Utah Jazz
GSW Golden State Warriors
LAC LA Clippers
LAL Los Angeles Lakers
PHX Phoenix Suns
SAC Sacramento Kings
DAL Dallas Mavericks
HOU Houston Rockets
MEM Memphis Grizzlies
NOP New Orleans Pelicans
SAS San Antonio Spurs`.split('\n')
const colors='007a45 343434 1655a6 1264a0 a81932 bd1733 80233a a82a41 204777 146543 b31b32 157585 921835 1360ae 263958 23447a 244e69 0877ac a82a31 3a3968 2353ac b81739 5a348d 773780 603a98 17548d b71733 526aa1 20375b 46515a'.split(' ')
const ids=teams.map((_,i)=>i),pos=['PG','SG','SF','PF','C'],abbr=i=>teams[i].slice(0,3),nameOf=i=>teams[i].slice(4),conf=i=>i<15?'Leste':'Oeste'
