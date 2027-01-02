"""Build only from source inputs in a disposable, isolated workspace."""
import shutil
import subprocess
import sys
from pathlib import Path


def build_fixture(root):
    base = Path(__file__).resolve().parent
    # Copy only source inputs. Never reuse local deployment output or credentials.
    package = root / "cloud/sara"
    package.mkdir(parents=True)
    for name in ("build.py", "pyproject.toml", "wrangler.jsonc", "*.sql", "src/*.py"):
        for path in base.glob(name):
            dest = package / path.relative_to(base)
            dest.parent.mkdir(exist_ok=True)
            shutil.copyfile(path, dest)
    api = root / "api"
    integrations = api / "_upstream/sellbird/integrations"
    integrations.mkdir(parents=True)
    for dest in [api/"sara-mail.py", *(integrations/n for n in
                 ("mail_provider.py", "gmail.py", "signature.py"))]:
        shutil.copyfile(base.parents[1]/dest.relative_to(root), dest)
    subprocess.run([sys.executable, "-I", "-B", "build.py"], cwd=package, check=True)
    return root / ".vercel/cloudsetup/worker"
