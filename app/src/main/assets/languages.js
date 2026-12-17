'use strict';
// Godot scripts use their own lexical rules, node paths and annotations.
CodeMirror.defineSimpleMode('gdscript',{
  start:[
    {regex:/#.*/,token:'comment'},
    {regex:/"""/,token:'string',next:'multi'},
    {regex:/'''/,token:'string',next:'singleMulti'},
    {regex:/(?:[&^r])?(?:"(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?)/,token:'string'},
    {regex:/@[a-zA-Z_]\w*/,token:'meta'},
    {regex:/[$%][\w/.]+/,token:'variable-2'},
    {regex:/(func|class|class_name|signal|enum)(\s+)(\w+)/,token:['keyword',null,'def']},
    {regex:/\b(?:and|as|assert|await|break|breakpoint|class|class_name|const|continue|elif|else|enum|extends|for|func|if|in|is|match|not|or|pass|preload|return|self|signal|static|super|var|void|when|while|yield)\b/,token:'keyword'},
    {regex:/\b(?:true|false|null|PI|TAU|INF|NAN)\b/,token:'atom'},
    {regex:/\b(?:float|int|bool|print|load|range|lerp|clamp|sin|cos|abs|min|max|randf|randi|str|[A-Z]\w*)\b/,token:'builtin'},
    {regex:/\b(?:0x[\da-f_]+|0b[01_]+|[\d_]+(?:\.[\d_]+)?(?:e[+-]?\d+)?)\b/i,token:'number'},
    {regex:/[=+\-*\/%&|<>!^]+/,token:'operator'},
    {regex:/\w+/,token:'variable'}],
  multi:[{regex:/.*?"""/,token:'string',next:'start'},{regex:/.+/,token:'string'}],
  singleMulti:[{regex:/.*?'''/,token:'string',next:'start'},{regex:/.+/,token:'string'}],
  meta:{lineComment:'#',dontIndentStates:['multi','singleMulti']}
});
CodeMirror.defineMIME('text/x-gdscript','gdscript');

// ID, label, MIME, filename aliases, suggested path, badge, starter.
const catalogue=[
 ['js','JavaScript','text/javascript','js mjs cjs','main.js','JS',`const loot = ['Gold', 'Crystal', 'Moonblade'];
loot.forEach((item, i) => console.log(i + 1, item));`],
 ['ts','TypeScript','text/typescript','ts mts cts','main.ts','TS',`type Item = { name: string; price: number };
const gem: Item = { name: 'Moonstone', price: 20 };
console.log(gem.name);`],
 ['jsx','JSX','text/jsx','jsx','Banner.jsx','JSX',`export default function Banner({ name }) {
  return <h1>Welcome, {name}</h1>;
}`],
 ['tsx','TSX','text/typescript-jsx','tsx','Badge.tsx','TSX',`type Props = { score: number };
export function Badge({ score }: Props) {
  return <strong>Score {score}</strong>;
}`],
 ['html','HTML','text/html','html htm','index.html','<>',`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Wolf Studio</title>
</head>
<body>
  <h1>Hello, WolfCode!</h1>
</body>
</html>`],
 ['css','CSS','text/css','css','style.css','#',`body {
  font-family: system-ui;
  background: #101219;
  color: #6fe6c1;
}`],
 ['scss','SCSS','text/x-scss','scss','style.scss','SC',`$accent: #6fe6c1;
button {
  background: $accent;
  &:hover { opacity: .9; }
}`],
 ['less','Less','text/x-less','less','style.less','LS',`@ink: #101219;
section { background: @ink; }`],
 ['sass','Sass','text/x-sass','sass','style.sass','SA',`$colour: #6fe6c1
body
  color: $colour`],
 ['vue','Vue','text/x-vue','vue','Counter.vue','V',`<script setup>
import { ref } from 'vue'
const count = ref(0)
</script>
<template>
  <button @click="count++">{{ count }}</button>
</template>`],

 ['json','JSON','application/json','json geojson webmanifest','items.json','{}',`{
  "name": "Moonblade",
  "level": 7,
  "equipped": true
}`],
 ['md','Markdown','text/markdown','md markdown mdwn','README.md','M↓',`# Wolf Studio

## Build notes

- Add the first level
- Playtest on Android`],
 ['xml','XML','text/xml','xml xsd xsl plist pom','items.xml','XML',`<?xml version="1.0"?>
<items>
  <item price="10">Moonstone</item>
</items>`],
 ['svg','SVG','text/xml','svg','badge.svg','SVG',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <path d="M50 5 L90 50 L50 95 L10 50 Z" fill="#6fe6c1"/>
</svg>`],
 ['yaml','YAML','text/x-yaml','yaml yml','game.yaml','Y',`game:
  title: Lunar Ridge
  levels:
    - Forest
    - Summit`],
 ['toml','TOML','text/x-toml','toml','game.toml','TM',`[renderer]
width = 1280
height = 720
fullscreen = false`],
 ['ini','INI / Properties','text/x-ini','ini properties cfg conf editorconfig','settings.ini','INI',`[audio]
music = true
volume = 80`],
 ['sql','SQL','text/x-sql','sql sqlite3sql','loot.sql','SQL',`-- The database starts empty on each run.
CREATE TABLE loot (
  item TEXT,
  rarity TEXT,
  gold INTEGER
);

INSERT INTO loot VALUES
  ('Moonblade', 'Legendary', 750),
  ('Wolf fang', 'Rare', 120),
  ('Ember', 'Common', 15);

SELECT item, rarity, gold
FROM loot
ORDER BY gold DESC;`],
 ['proto','Protocol Buffers','text/x-protobuf','proto','player.proto','PB',`syntax = "proto3";

message Player {
  string name = 1;
  int32 level = 2;
}`],
 ['gd','GDScript','text/x-gdscript','gd','player.gd','GD',`extends CharacterBody2D

@export var speed: float = 220.0

func _physics_process(_delta: float) -> void:
    var direction := Input.get_vector(
        "ui_left", "ui_right", "ui_up", "ui_down"
    )
    velocity = direction * speed
    move_and_slide()`],

 ['py','Python','text/x-python','py pyw pyi','main.py','PY',`# Add another treasure and run it again.
loot = {"Moonblade": 750, "Wolf fang": 120, "Ember": 15}

def total(items):
    return sum(items.values())

for name, gold in loot.items():
    print(name, "-", gold, "gold")

print("Total:", total(loot))`],
 ['php','PHP','application/x-httpd-php','php php8 phtml','index.php','PHP',`<?php
function greet(string $name): string {
    return "Welcome, " . $name;
}
echo greet("Wolf");`],
 ['lua','Lua','text/x-lua','lua','main.lua','Lua',`local player = { name = "Wolf", hp = 100 }

local function hit(damage)
  player.hp = math.max(0, player.hp - damage)
end

hit(15)
print(player.name, player.hp)`],
 ['rb','Ruby','text/x-ruby','rb rbw rake gemspec ru','main.rb','RB',`def reward(level)
  level * 25
end

puts reward(3)`],
 ['sh','Shell','text/x-sh','sh bash zsh ksh bashrc zshrc profile','run.sh','$_',`#!/bin/sh
name="Wolf Studio"
printf 'Welcome to %s\\n' "$name"`],
 ['ps1','PowerShell','application/x-powershell','ps1 psm1 psd1','greet.ps1','PS',`param([string]$Name = 'Wolf')

Write-Output "Hello, $Name!"`],
 ['r','R','text/x-rsrc','r rscript','scores.R','R',`scores <- c(10, 20, 30)
print(mean(scores))`],
 ['pl','Perl','text/x-perl','pl pm t','main.pl','PL',`use strict;
use warnings;

my $name = "Wolf";
print "Hello, $name!\\n";`],
 ['jl','Julia','text/x-julia','jl','main.jl','JL',`function score(points)
    return sum(points)
end
println(score([10, 20, 30]))`],
 ['pas','Pascal','text/x-pascal','pas pp','hello.pas','Pas',`program Hello;
begin
  WriteLn('Hello, Wolf!');
end.`],

 ['c','C','text/x-csrc','c h','main.c','C',`#include <stdio.h>

int main(void) {
    puts("Hello, Wolf!");
    return 0;
}`],
 ['cpp','C++','text/x-c++src','cpp cc cxx hpp hxx hh ino','main.cpp','C++',`#include <iostream>

int main() {
    std::cout << "Hello, Wolf!" << std::endl;
    return 0;
}`],
 ['cs','C#','text/x-csharp','cs csx','Program.cs','C#',`using System;

class Program {
    static void Main() {
        Console.WriteLine("Hello, Wolf!");
    }
}`],
 ['objc','Objective-C','text/x-objectivec','m mm','main.m','Obj',`#import <Foundation/Foundation.h>

int main(void) {
    @autoreleasepool {
        NSLog(@"Hello, Wolf!");
    }
    return 0;
}`],
 ['go','Go','text/x-go','go','main.go','Go',`package main

import "fmt"

func main() {
    fmt.Println("Hello, Wolf!")
}`],
 ['rs','Rust','text/x-rustsrc','rs','main.rs','RS',`fn main() {
    let loot = [750, 120, 15];
    let total: i32 = loot.iter().sum();
    println!("Total gold: {}", total);
}`],
 ['swift','Swift','text/x-swift','swift','main.swift','SW',`let scores = [10, 20, 30]
let total = scores.reduce(0, +)
print(total)`],
 ['java','Java','text/x-java','java','Main.java','J',`public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, Wolf!");
    }
}`],
 ['kt','Kotlin','text/x-kotlin','kt kts','Main.kt','KT',`fun main() {
    val scores = listOf(10, 20, 30)
    println(scores.sum())
}`],
 ['dart','Dart','application/dart','dart','main.dart','D',`void main() {
  final loot = [750, 120, 15];
  print(loot.reduce((a, b) => a + b));
}`],

 ['scala','Scala','text/x-scala','scala sc','Main.scala','SC',`object Main {
  def main(args: Array[String]): Unit = {
    println("Hello, Wolf!")
  }
}`],
 ['groovy','Groovy','text/x-groovy','groovy gradle','game.groovy','Gr',`def points = [10, 20, 30]
println points.sum()`],
 ['glsl','GLSL','x-shader/x-fragment','glsl vert frag geom vs','colour.frag','GL',`#version 300 es
precision mediump float;
out vec4 colour;

void main() {
  colour = vec4(0.4, 1.0, 0.8, 1.0);
}`],
 ['ml','OCaml','text/x-ocaml','ml mli','main.ml','ML',`let double x = x * 2
let () = print_int (double 21)`],
 ['fsx','F#','text/x-fsharp','fs fsx fsi','score.fsx','F#',`let scores = [10; 20; 30]
let total = List.sum scores
printfn "%d" total`],
 ['clj','Clojure','text/x-clojure','clj cljs cljc edn','main.clj','CL',`(def scores [10 20 30])
(println (reduce + scores))`],
 ['hs','Haskell','text/x-haskell','hs','Main.hs','HS',`main :: IO ()
main = putStrLn "Hello, Wolf!"`],
 ['cmake','CMake','text/x-cmake','cmake','CMakeLists.txt','CM',`cmake_minimum_required(VERSION 3.16)
project(Moonstone LANGUAGES CXX)
add_executable(moonstone main.cpp)`],
 ['docker','Dockerfile','text/x-dockerfile','dockerfile containerfile','Dockerfile','DK',`FROM python:3.12-slim
WORKDIR /app
COPY main.py .
CMD ["python", "main.py"]`],
 ['diff','Diff','text/x-diff','diff patch','edit.diff','±',`--- a/notes.txt
+++ b/notes.txt
@@ -1 +1 @@
-Old title
+New title`]
].map(([id,name,mime,aliases,path,tag,code])=>({id,name,mime,aliases:aliases.split(' '),path,tag,code:code+'\n'}));

const plain={id:'txt',name:'Plain text',mime:'text/plain',aliases:['txt'],path:'notes.txt',tag:'TXT',code:''};
const byId=new Map([...catalogue,plain].map(x=>[x.id,x]));
const byType=new Map(catalogue.flatMap(x=>x.aliases.map(a=>[a,x])));
function detect(file,source=''){
  let name=base(file).toLowerCase();
  if(name==='cmakelists.txt')return byId.get('cmake');
  if(/^(dockerfile|containerfile)(\.|$)/.test(name))return byId.get('docker');
  if(['rakefile','gemfile'].includes(name))return byId.get('rb');
  if(byType.has(ext(file)))return byType.get(ext(file));
  if(!name.includes('.')&&source.startsWith('#!')){
    const exe=source.split('\n',1)[0].match(/\b(python\d*|node|ruby|perl|bash|sh|zsh|lua)\b/);
    if(exe)return byId.get(exe[1].startsWith('python')?'py':({node:'js',ruby:'rb',perl:'pl',lua:'lua'}[exe[1]]||'sh'));
  }
  return plain;
}
function language(file){
  return byId.get(proj.overrides?.[file])||detect(file,proj.files[file]||'');
}
function badge(file,custom){
  const m=custom||language(file);
  if(['js','html','md','css'].includes(m.id))return '<span class="kind '+m.id+'">'+esc(m.tag)+'</span>';
  const tone=({py:'gold',sql:'mint',cs:'lilac',gd:'blue',rs:'peach',kt:'lilac',lua:'blue',swift:'peach',json:'gold',sh:'mint',dart:'blue',go:'blue',rb:'peach'})[m.id]||['mint','blue','lilac','gold','peach'][m.id.charCodeAt(0)%5];
  return '<span class="kind abbr '+tone+'">'+esc(m.tag)+'</span>'
}

const runnable=new Set(['py','sql','js','html','css','svg','json']);
function support(m){
  return ({py:'Python console',sql:'SQLite tables',js:'Browser',html:'Web preview',css:'With HTML',svg:'Image preview',json:'Validate'})[m.id]||'Edit only'
}
function refreshLanguage(){
  const m=language(proj.current);
  if(cm.getOption('mode')!==m.mime)cm.setOption('mode',m.mime);
  $('lang').textContent=m.name;
  $('langPick').innerHTML='<span class="ellips">'+esc(m.name)+'</span>'+icon('ChevronDown');
  $('langPick').title=m.name+' · '+support(m)+' · Change language';
  $('langPick').setAttribute('aria-label','Language: '+m.name);
  $('run').title=support(m)+' · Run (Ctrl + Enter)';
  $('run').setAttribute('aria-label','Run · '+support(m));
}
function setLanguage(m){
  if(!proj.overrides)proj.overrides={};
  if(m)proj.overrides[proj.current]=m.id;else delete proj.overrides[proj.current];
  dismiss();viewFile(proj.current,false);save()
}
function languagePicker(use='change',fn){
  const change=use==='change';
  const preferred=['py','sql','js','gd','cs','rs','lua','ts','cpp','kt'];
  const title={change:'File language',create:'Choose a language',project:'Start a project'}[use];
  show(title,`<div class="langintro">${change?'Choose highlighting and what Run does. Your file name and code stay the same.': 'Choose a starter example. Edit-only languages use an external runtime.'}</div>
    <input id="filterLang" type="search" placeholder="Search 50 languages and formats" aria-label="Filter languages" ${mobile()?'':'autofocus'}>
    <div id="langChoices"></div>`);
  function update(){
    const q=$('filterLang').value.trim().toLowerCase().replace(/^\./,'');
    const list=$('langChoices');list.replaceChildren();
    function choice(m,label,extra,active,choose){
      const b=document.createElement('button');b.className='item choice'+(active?' active':'');
      b.dataset.lang=m?.id||'auto';
      b.innerHTML=(m?badge(m.path,m):icon('WandSparkles'))+`<span class="grow">${esc(label)}</span><span class="suffix">${esc(extra)}</span>${active?icon('Check'):''}`;
      b.onclick=()=>choose(m);list.append(b);
    }
    const tag=text=>{const e=document.createElement('div');e.className='over';e.textContent=text;list.append(e)};
    if(change&&(!q||'automatic'.includes(q)))choice(null,'Automatic',detect(proj.current,proj.files[proj.current]).name,!proj.overrides?.[proj.current],setLanguage);
    const matches=catalogue.concat(change?[plain]:[]).filter(m=>{
      const other=({sh:'bash zsh',sql:'sqlite',gd:'godot',cs:'csharp unity',cpp:'cplusplus',js:'node',py:'python3',rs:'rust',glsl:'shader',ps1:'powershell',rb:'ruby'})[m.id]||'';
      return (m.name+' '+m.aliases.join(' ')+' '+m.path+' '+other).toLowerCase().includes(q)
    });
    const rank=m=>q?(m.aliases.includes(q)||m.name.toLowerCase()===q?0:m.name.toLowerCase().startsWith(q)?1:2):preferred.includes(m.id)?preferred.indexOf(m.id):30;
    matches.sort((a,b)=>rank(a)-rank(b)||a.name.localeCompare(b.name));
    if(matches.length)tag(q?'Matches':'Quick picks');
    let wasTop=true;
    for(const m of matches){
      if(!q&&rank(m)===30&&wasTop){tag('More languages & formats');wasTop=false}
      choice(m,m.name,(m.id==='docker'?'Dockerfile':'.'+m.aliases[0])+'  ·  '+support(m),change&&proj.overrides?.[proj.current]===m.id,change?setLanguage:fn)
    }
    if(!list.children.length)tag('No matching language');
    list.scrollTop=0;
  }
  $('filterLang').oninput=update;
  $('filterLang').onkeydown=e=>{if(e.key==='Enter')$('langChoices').querySelector('button')?.click()};
  update()
}
function newFile(initial='',sample=false){
  show('New file',`<form id="nameForm">
    <label>File path<input id="newName" maxlength="150" placeholder="src/utils.js" value="${esc(initial)}" required ${mobile()?'':'autofocus'}></label>
    <div class="row" id="fileDetails"></div><label id="sampleRow" class="row"><input type="checkbox" id="useExample" ${sample?'checked':''}> Include starter example</label>
    <div id="warning" class="err"></div>
    <div class="actions"><button class="primary" type="submit">Create file</button></div>
    </form><hr><div class="over">Start from an example</div>
    <div id="sampleBtns"></div>
    <button id="allLang" class="item">${icon('Braces')} All 50 languages &amp; formats <div class="grow"></div>${icon('ChevronRight')}</button>`);
  const update=()=>{
    const m=detect($('newName').value.trim());
    $('fileDetails').innerHTML=badge('',m)+'<b>'+esc(m.name)+'</b><div class="grow"></div><small>'+support(m)+'</small>';
    $('sampleRow').hidden=m===plain;
  };
  const use=(m,from=$('newName').value)=>{
    const prefix=from.split('/').slice(0,-1).join('/');
    const path=(prefix?prefix+'/':'')+m.path;
    const names=new Set(Object.keys(proj.files).map(name=>name.toLowerCase()));
    let n=1,s=path;
    while(names.has(s.toLowerCase())){n++;s=path.replace(/(\.[^./]+)?$/,'-'+n+'$1')}
    newFile(s,true)
  };
  for(const key of ['py','sql','gd','cs']){
    const m=byId.get(key),b=document.createElement('button');b.innerHTML=badge(m.path,m)+esc(m.name);b.className='secondary';b.onclick=()=>use(m);$('sampleBtns').append(b)
  }
  $('allLang').onclick=()=>{
    const oldName=$('newName').value;
    languagePicker('create',m=>use(m,oldName))
  };
  $('newName').oninput=update;update();
  $('nameForm').onsubmit=e=>{
    e.preventDefault();const name=$('newName').value.trim(),m=detect(name);
    try{addFile(name,$('useExample').checked?m.code:'');dismiss()}
    catch(err){$('warning').textContent=err.message}
  }
}
function languageProject(m){
  askName('Create project',m.id==='sql'?'Loot database':m.name+' starter',name=>{
    const p=createProject(name,{[m.path]:m.code});
    db.projects.push(p);switchProject(p,false);
    if(runnable.has(m.id)&&m.id!=='css')runPreview();
    else{note(m.name+' starter ready. '+(m.id==='css'?'Link the stylesheet from an HTML file.':'Edit here and export the ZIP to use your own tools.'))}
  })
}
