param([string]$Deck,[string]$Folder)
$ErrorActionPreference='Stop'
$dst=(Resolve-Path $Folder).Path
$data=Get-Content (Join-Path $PSScriptRoot 'slides.json') -Raw -Encoding utf8 | ConvertFrom-Json
$pp=New-Object -ComObject PowerPoint.Application
$p=$pp.Presentations.Open((Resolve-Path $Deck).Path,-1,-1,0)
try {
 foreach($s in $data){
  $n=[int]$s.n; $slide=$p.Slides.Item($n);$shapes=@{}
  foreach($shape in $slide.Shapes){$shapes[[int]$shape.Id]=$shape}
  $first=0
  foreach($e in $s.effects){
   if($e.step -eq 0){$first=-1}
   $shape=$shapes[[int]$e.id]
   if(!$shape){throw "Missing shape $n / $($e.id)"}
   if($e.paragraph){
    $range=$shape.TextFrame2.TextRange.Paragraphs([int]$e.paragraph,1)
    $range.Font.Fill.Transparency=1.0
   }elseif($e.kind -eq 'entr' -or ($n -eq 4 -and $e.kind -eq 'emph')){$shape.Visible=0}
  }
  for($j=$first;$j -le $s.steps;$j++){
   foreach($e in $s.effects){
    if($e.step -ne $j){continue}
    $shape=$shapes[[int]$e.id]
    if(($n -eq 3 -or $n -eq 4) -and $e.id -ge 7){continue}
    if($e.paragraph){$range.Font.Fill.Transparency=0.0}
    elseif($e.kind -eq 'exit'){$shape.Visible=0}
    elseif($e.kind -eq 'entr'){$shape.Visible=-1}
    elseif($n -eq 19){$shape.ScaleWidth(1.5,0,1);$shape.ScaleHeight(1.5,0,1)}
   }
   $slide.Export("$dst\$n-$j.png","PNG",1080,1920)
  }
 }
} finally {$p.Saved=-1;$p.Close()}