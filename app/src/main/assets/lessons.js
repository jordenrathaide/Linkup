// The 20 built-in labs. Edit the text here to change them.
const LESSONS = [
  // Week 1: Python basics
  { t: "Set up your workspace", s: ["Install Python 3 and VS Code on your PC", "Make a folder called netlab and run: git init", "Create hello.py that prints your name, run it, then commit it"], h: "print(\"Hello, Jorden\")" },
  { t: "Lists and loops", s: ["Make a list of five device names", "Print each one with a for loop", "Number them using enumerate"], h: "for n, name in enumerate(devices, start=1):\n    print(n, name)" },
  { t: "Read a device file", s: ["Create devices.txt with one lab IP per line", "Read it in Python and skip blank lines", "Print how many devices you loaded"], h: "with open(\"devices.txt\") as f:\n    ips = [x.strip() for x in f if x.strip()]" },
  { t: "Ping one device", s: ["Import subprocess", "Ping one lab IP from Python", "Print UP or DOWN from the return code"], h: "r = subprocess.run([\"ping\", \"-n\", \"1\", ip])\nprint(\"UP\" if r.returncode == 0 else \"DOWN\")\n# On Linux use -c instead of -n" },
  { t: "Ping the whole list", s: ["Put the ping code in a function", "Loop over every IP in devices.txt", "Save the results to results.csv and commit"], h: "def is_up(ip):\n    ...\n    return r.returncode == 0" },
  // Week 2: SSH and backups
  { t: "Connect over SSH", s: ["Run: pip install netmiko", "Connect to your lab switch", "Run show version and print the output"], h: "from netmiko import ConnectHandler\ncon = ConnectHandler(device_type=\"cisco_ios\",\n    host=ip, username=user, password=pw)\nprint(con.send_command(\"show version\"))" },
  { t: "Keep passwords out of code", s: ["Ask for the password with getpass", "Remove any password already in your script", "Add a .gitignore so secrets never reach Git"], h: "from getpass import getpass\npw = getpass(\"Switch password: \")" },
  { t: "Save a config backup", s: ["Run show running-config from Python", "Write the output to a file", "Open the file and check it is complete"], h: "Configs contain secrets. Add backups/ to .gitignore." },
  { t: "Add dates to file names", s: ["Import datetime", "Name files like sw1_2027-01-14.cfg", "Store them in a backups folder"], h: "from datetime import date\nname = f\"{host}_{date.today()}.cfg\"" },
  { t: "Handle failures", s: ["Wrap the connection in try and except", "Test it with a wrong IP address", "Make the script carry on to the next device"], h: "except Exception as e:\n    print(f\"{ip} failed: {e}\")" },
  // Week 3: Compare
  { t: "Compare two files", s: ["Import difflib", "Load two backup files as lists of lines", "Print only the differences"], h: "diff = difflib.unified_diff(old, new, lineterm=\"\")\nprint(\"\\n\".join(diff))" },
  { t: "Make a real change", s: ["Change one port description on the lab switch", "Take a new backup", "Confirm your diff shows that change"], h: "Lab switch only, not work equipment." },
  { t: "Find the latest two backups", s: ["Use pathlib to list the backups", "Sort them by name", "Compare the newest two automatically"], h: "files = sorted(Path(\"backups\").glob(\"sw1_*.cfg\"))\nold, new = files[-2:]" },
  { t: "Ignore the noise", s: ["Find lines that change on every backup", "Filter them out before comparing", "Check that real changes still show"], h: "The last configuration change timestamp is a common one." },
  { t: "Write a report", s: ["List each device as changed or unchanged", "Save it as report.html", "Open it in your browser"], h: "Use html.escape() on config text before adding it to a page." },
  // Week 4: Publish
  { t: "Tidy the code", s: ["Split the script into small functions", "Give each one a clear name", "Run everything again and commit"], h: "Aim for functions you can read without scrolling." },
  { t: "Add command options", s: ["Import argparse", "Add a --devices option for the file name", "Test it with python backup.py --help"], h: "p = argparse.ArgumentParser()\np.add_argument(\"--devices\", default=\"devices.txt\")" },
  { t: "Schedule it", s: ["Pick Task Scheduler or cron", "Schedule the ping script to run daily", "Check the output the next day"], h: "Start with the ping script, since it needs no password." },
  { t: "Write the README", s: ["Say what problem it solves in two lines", "Show how to install and run it", "Add a sample report with fake IPs and names"], h: "Write it for a customer, not for yourself." },
  { t: "Publish your project", s: ["Check the files and Git history for passwords and real IPs", "Push it to a public GitHub repository", "Write one sentence you could send a client"], h: "If a secret was ever committed, start a clean repository." }
];
const WEEKS = ["Python basics", "SSH and backups", "Compare configs", "Publish it"];
