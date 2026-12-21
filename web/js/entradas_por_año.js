"use strict";

import { cancionRenderer } from "./renderers/render_entradas.js";
import { supabase } from "./supabase.js";
import { messageRenderer } from './renderers/messages.js';
async function main() {
    try {

        let btn_buscar_año_entradas = document.getElementById("btn-buscar-año-entradas");
        if (btn_buscar_año_entradas) {
            btn_buscar_año_entradas.addEventListener("click", cargarAñoEntradasPorPuesto);
        }

        let btn_todas_las_canciones_del_año = document.getElementById("btn-todas-las-canciones-del-año");
        if (btn_todas_las_canciones_del_año) {
            btn_todas_las_canciones_del_año.addEventListener("click", todasLasCancionesDelAño);
        }

        let btn_top_n1_año = document.getElementById("btn-top-n1-año");
        if (btn_top_n1_año) {
            btn_top_n1_año.addEventListener("click", topArtistasN1año);
        }

        let btn_top_entradas_año = document.getElementById("btn-top-entradas-año");
        if (btn_top_entradas_año) {
            btn_top_entradas_año.addEventListener("click", topArtistasEntradasAño);
        }
/*
        document.getElementById("entradas-año-form").addEventListener("submit", e => {
            e.preventDefault();
            buscar();
        });
*/
        const params = new URLSearchParams(window.location.search);

        let { data: fecha_ultima, error: error_ultima } = await supabase
            .from("vista_ultima_fecha")
            .select("fecha_ultima")
            .single();

        if (error_ultima) throw error_ultima;
        
        const año = params.get("año") ?? new Date(fecha_ultima.fecha_ultima).getFullYear();

        document.getElementById("año-entradas-input").value = año;

        await cargarAñoEntradasPorPuesto();
        //await asCardGallery(año);

    } catch (err) {
        messageRenderer.showErrorMessage(err);
    }
}


function buscar() {
    const año = document.getElementById("año-entradas-input").value;
    if (!año) return;

    history.pushState({}, "", `?año=${año}`);

    const lista = document.getElementById("resumen-año");
    lista.replaceChildren();

    return año;
}

async function cargarAñoEntradasPorPuesto() {

    const año = buscar();
    if (!año) return;

    document.getElementById("title-entradas-de-año").innerHTML = `Entradas de ${año}`;

    let { data, error } = await supabase
        .rpc("vista_entradas_año", {
            anio: año
        });
    if (error) throw error;

    const bodyDiv = document.getElementById("resumen-año");

    let html_total = `<div class="table-responsive">
        <table class="table tabla-canciones-años">
            <tbody id="body-entradas-año">`;
    for (let i = 1; i <= 50; i++) {
        html_total += `<tr> <td scope="col">${i}</td>`
        for (let cancion of data) {
            if (cancion.puesto_entrada == i) {
                html_total += asCard(cancion);
            }
        }
        html_total += `</tr>`
    }
    html_total += `</tbody>
        </table>
        </div>`;

    bodyDiv.innerHTML = html_total;

}

function asCard(cancion) {

    let reentrada = "";
    if (cancion.tipo == "Reentrada") {
        reentrada = "(RE) ";
    }

    let num1 = "";
    if (cancion.numeros_1 == 1) {
        num1 = `rgb(255, 227, 67)`;
    } else if (cancion.numeros_1 == 2) {
        num1 = `rgb(255, 162, 63)`;
    } else if (cancion.numeros_1 >= 3) {
        num1 = `rgb(255, 60, 60)`;
    }else{
        num1 = `rgb(255, 255, 255)`;
    }

    let html = `
        <td scope="col"><span class="badge rounded-pill" style="background-color: ${num1}; color: black; width: 100px; text-align: left; display: inline-block;">${reentrada}${cancion.titulo}</span></td>
        `;

    return html;

}

async function todasLasCancionesDelAño() {

    const año = buscar();
    if (!año) return;

    document.getElementById("title-entradas-de-año").innerHTML = `Canciones de ${año}`;

    const bodyDiv = document.getElementById("resumen-año");
    bodyDiv.replaceChildren();

    let { data, error } = await supabase
        .from("vista_canciones")
        .select("*")
        .gte("fecha_debut", `${año}-01-01`)
        .lt("fecha_debut", `${Number(año) + 1}-01-01`)
        .order("fecha_debut", { ascending: true });

    let html = `<div class="tabla-scroll">
        <table class="table tabla-grande">
            <thead>
                <tr>
                    <th scope="col"></th>
                    <th scope="col" style="width:180px;">Canción</th>
                    <th scope="col">Artistas</th>
                    <th scope="col" style="width:75px;">Max</th>
                    <th scope="col" style="width:75px;">Sem</th>
                    <th scope="col" style="width:75px;">Punt</th>
                    <th scope="col" style="width:65px;">Top 5</th>
                    <th scope="col" style="width:75px;">Top 10</th>
                    <th scope="col" style="width:110px;">Fecha debut</th>
                    <th scope="col" style="width:110px;">Fecha peak</th>
                </tr>
            </thead>
            <tbody id="body-canciones-año">`;
    for (let cancion of data) {
        html += cancionRenderer.asCard(cancion, "entradas");
    }
    html += `</tbody>
        </table>
        </div>`;
    
    bodyDiv.innerHTML = html;
}

async function topArtistasN1año() {

    const año = buscar();
    if (!año) return;

    document.getElementById("title-entradas-de-año").innerHTML = `Artistas con más números 1 en ${año}`;

    const bodyDiv = document.getElementById("resumen-año");
    bodyDiv.replaceChildren();

    let { data, error } = await supabase
        .rpc("vista_repaso_artistas_año", {
            anio: año
        })
        .order("numeros_1", { ascending: false })
        .order("fecha_ultimo_n1");
    if (error) throw error;

    let html = `<div class="tabla-scroll">
            <table class="table">
                <thead>
                    <tr>
                        <th scope="col">#</th>
                        <th scope="col">Artista</th>
                        <th scope="col">Número de números 1</th>
                    </tr>
                </thead>
                <tbody id="body-num1">`;
    let i = 1;
    for (let artista of data) {
        html += asCardArtistas(artista, "n1", i);
        i++;
    }
    
    html += `</tbody>
    </table>
    </div>`;
    
    bodyDiv.innerHTML = html;
}

async function topArtistasEntradasAño() {

    const año = buscar();
    if (!año) return;

    document.getElementById("title-entradas-de-año").innerHTML = `Artistas con más canciones en ${año}`;

    const bodyDiv = document.getElementById("resumen-año");
    bodyDiv.replaceChildren();

    let { data, error } = await supabase
        .rpc("vista_repaso_artistas_año", {
            anio: año
        })
        .order("num_canciones", { ascending: false })
        .order("fecha_ultima_entrada", { ascending: true, nullsFirst: true });
    if (error) throw error;

    let html = `<div class="tabla-scroll">
            <table class="table">
                <thead>
                    <tr>
                        <th scope="col">#</th>
                        <th scope="col">Artista</th>
                        <th scope="col">Número de canciones</th>
                    </tr>
                </thead>
                <tbody id="body-entradas">`;
    let i = 1;
    for (let artista of data) {
        html += asCardArtistas(artista, "entradas", i);
        i++;
    }
    
    html += `</tbody>
    </table>
    </div>`;
    
    bodyDiv.innerHTML = html;
}

function asCardArtistas(cancion,tipo,i) {
    let num="";
        if(tipo=="entradas"){
            num = cancion.num_canciones;
        }else{
            num = cancion.numeros_1;
        }

        let html = `<tr>
<td scope="col">${i}</td>
<td scope="col">${cancion.nombre}</td>
<td scope="col">${num}</td>
</tr>`;

        if(tipo=="n1" && cancion.numeros_1==0){
            html = "";
        }
        return html;

}

document.addEventListener("DOMContentLoaded", main);
