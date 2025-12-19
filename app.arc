@app
myapp

@aws
profile sanity
runtime nodejs24.x

@plugins
workflow

@workflows
basic
  timeout 900
  retains 14
