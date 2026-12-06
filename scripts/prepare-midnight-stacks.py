"""Rebuild the live room painting and its provenance record from the local master."""
from pathlib import Path
from PIL import Image
import hashlib,json
root=Path(__file__).resolve().parents[1]/'librarian'
source=root/'source/midnight-stacks-master.webp'
image=Image.open(source).convert('RGB')
# Frame the balcony and leave the bottom apron aligned with the old floor.
left,top,right,bottom=0,round(image.height*.015),image.width,round(image.height*.894)
target=root/'midnight-stacks.webp'
out=image.crop((left,top,right,bottom)).resize((1600,766),Image.Resampling.LANCZOS)
out.save(target,'WEBP',quality=86,method=6)
manifest=root/'art-manifest.json'
data=json.loads(manifest.read_text())
data['assets']=[a for a in data['assets'] if a['file']!=target.name]+[{
 'file':target.name, 'role':'Midnight Stacks live backdrop; decorative, no baked-in text, characters or controls',
 'width':1600,'height':766,'transparent':False,'max_bytes':290000,
 'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),
 'source':'source/midnight-stacks-master.webp','source_sha256':hashlib.sha256(source.read_bytes()).hexdigest()
}]
manifest.write_text(json.dumps(data,indent=2)+'\n')
