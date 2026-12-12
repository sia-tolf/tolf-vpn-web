$ErrorActionPreference='Stop'
$root=Join-Path $env:RUNNER_TEMP ('tolf-'+[guid]::NewGuid())
$null=New-Item $root -ItemType Directory
$reg='Software\TolfTest\'+[guid]::NewGuid()
$source=Get-Content windows/openconnect-setup-v2.ps1 -Raw
$source=$source.Replace('Software\OpenConnect-GUI Team\OpenConnect-GUI',$reg)
$source=$source.Replace('[Environment]::GetFolderPath([Environment+SpecialFolder]::DesktopDirectory)','$root')
$source=$source.Replace('$client.DownloadData($url)','$testPfx.Clone()').Replace('New-Object Net.WebClient','$null')
$source=$source.Replace("if (!"+'$exe'+")", '$exe=Join-Path $root "mock.exe";if (!$exe)').Replace('Start-Process -FilePath $exe','Write-Host "Mock GUI"')
$installer=[scriptblock]::Create($source)
$id=[guid]::NewGuid().ToString()
$user='tolf-oc-'+$id.Replace('-','')
$key=[Security.Cryptography.RSA]::Create();$key.KeySize=2048
$req=[Security.Cryptography.X509Certificates.CertificateRequest]::new("CN=$user",$key,[Security.Cryptography.HashAlgorithmName]::SHA256,[Security.Cryptography.RSASignaturePadding]::Pkcs1)
$cert=$req.CreateSelfSigned([datetimeoffset]::Now.AddMinutes(-1),[datetimeoffset]::Now.AddHours(1))
$testPfx=$cert.Export([Security.Cryptography.X509Certificates.X509ContentType]::Pfx,'test')
$points=@(
 @{name='TOLF Moscow';gateway='https://oc.tolf.is:4443'},
 @{name='TOLF Riga';gateway='https://oc-riga.tolf.is:443'},
 @{name='TOLF Saint Petersburg';gateway='https://oc-spb.tolf.is:4443'},
 @{name='TOLF New York';gateway='https://oc-us.tolf.is:4443'}
)
function Install-Test($set){
 $json=@{deviceId=$id;username=$user;password='test';certificateUrl=('https://api.tolf.is/oc/access/import/'+('x'*43)+'.p12');profiles=@($set)}|ConvertTo-Json -Depth 5 -Compress
 & $installer -ConfigBase64 ([Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($json)))
}
function Verify-Test($set){
 $k=[Microsoft.Win32.Registry]::CurrentUser.OpenSubKey($reg)
 try{
  if($k.SubKeyCount -ne $set.Count){throw 'Wrong count'}
  foreach($point in $set){
   $child=$k.OpenSubKey('server:'+$point.name)
   try{
    if($child.GetValue('server') -ne $point.gateway){throw 'Wrong gateway'}
    $encoded=$child.GetValue('client-key').Substring(15).TrimEnd(')')
    $plain=[Security.Cryptography.ProtectedData]::Unprotect([Convert]::FromBase64String($encoded),[Text.Encoding]::UTF8.GetBytes($point.gateway+[char]0),[Security.Cryptography.DataProtectionScope]::CurrentUser)
    if([Text.Encoding]::UTF8.GetString($plain) -notmatch 'BEGIN RSA PRIVATE KEY'){throw 'Invalid key'}
   }finally{$child.Close()}
  }
 }finally{$k.Close()}
}
function Read-Host {return 'REMOVE'}
function Run-Helper($name){
 $cmd=Get-Content (Join-Path $root "TOLF VPN $name*.cmd") -Raw
 $body=($cmd -split (':TOLF_'+$name+'_PAYLOAD\r?\n'),2)[1]
 & ([scriptblock]::Create($body))
}
try{
 foreach($count in 4,2,1){
  $set=@($points | Select-Object -First $count)
  Install-Test $set
  Verify-Test $set
  Run-Helper Remove
  Verify-Test @()
  Run-Helper Restore
  Verify-Test $set
  Run-Helper Remove
  Verify-Test @()
  Remove-Item (Join-Path $root '*.cmd')
  Write-Host "Passed $count profiles"
 }
}finally{
 [Microsoft.Win32.Registry]::CurrentUser.DeleteSubKeyTree($reg,$false)
 $cert.Dispose();$key.Dispose()
 Remove-Item $root -Recurse -Force
}
