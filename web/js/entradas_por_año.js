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

        let btn_peak_345 = document.getElementById("btn-peak-345");
        if (btn_peak_345) {
            btn_peak_345.addEventListener("click", peak345);
        }

        let btn_rdps_año = document.getElementById("btn-rdps-año");
        if (btn_rdps_año) {
            btn_rdps_año.addEventListener("click", rdpsAño);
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
                    <th scope="col" style="width:35px;"></th>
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
    let i = 1;
    for (let cancion of data) {
        html += cancionRenderer.asCard(cancion, "entradas",i);
        i++;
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

    let textoArtistasN1 = `Artistas con más numeros 1 en ${año}`;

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
    let num1 = 100;
    for (let artista of data) {
        html += asCardArtistas(artista, "n1", i);
        i++;

        if(artista.numeros_1>0){
            if (artista.numeros_1<num1){
                num1=artista.numeros_1
                textoArtistasN1=textoArtistasN1.replace(/, $/, "");
                textoArtistasN1+=`

`;
                for (let j = 1; j <= num1; j++) {
                    textoArtistasN1+="🏆";
                }
                textoArtistasN1+=`
`;
                textoArtistasN1+=`${artista.nombre}, `;
            }else{
                textoArtistasN1+=`${artista.nombre}, `;
            }
        }

    }
    textoArtistasN1=textoArtistasN1.replace(/, $/, "");
    
    html += `</tbody>
    </table>
    </div>
    <div class="mt-4 mb-4 text-center">
            <h4 class="mb-3">Copiar clasificación</h4>
        <div class="d-flex flex-wrap justify-content-center gap-2">
        <button class="btn btn-sm btn-outline-secondary px-3" id="copiar-artistas-n1">
                        Copiar
                    </button>
                    </div>
    </div> <br><br>`;


    
    bodyDiv.innerHTML = html;

    const botones = bodyDiv.querySelectorAll("[id^='copiar-']");

    botones.forEach(boton => {

        boton.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(`${textoArtistasN1}`);
            } catch (err) {
                console.error(err);
            }
        });
    });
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

async function peak345() {

    const año = buscar();
    if (!año) return;

    document.getElementById("title-entradas-de-año").innerHTML = `Canciones que se han quedado en el top 5 en ${año}`;

    const bodyDiv = document.getElementById("resumen-año");
    bodyDiv.replaceChildren();

    let textoPeaks345 = `Canciones que se han quedado en el top 5 en ${año}
`;

    let html_total = ``;

    for (let peak = 2; peak <= 5; peak++) {
        let { data, error } = await supabase
            .from("vista_canciones")
            .select("*")
            .eq("peak", peak)
            .gte("fecha_peak", `${año}-01-01`)
            .lt("fecha_peak", `${Number(año) + 1}-01-01`)
            .order("fecha_peak");
        if (error) throw error;

        let html_sin_datos = `<div class="mt-4 mb-4 text-center"><h4 class="mb-3">Peak #${peak}</h4></div>`

        if (!data || data.length === 0) {
            html_sin_datos += `<div class="mt-4 mb-4 text-center"><h6 class="mb-3">Ninguna cancion se quedó en el #${peak} en ${año}</h6></div><br><br>`
            html_total += html_sin_datos;
        }else{

        let html = html_sin_datos;
        html += `<div class="tabla-scroll">
            <table class="table tabla-grande">
                <thead>
                    <tr>
                        <th scope="col" style="width:35px;"></th>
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
                <tbody id="body-peak">`;

        textoPeaks345+=`
`;
        let i = 1;
        for (let cancion of data || []) {
        
            html += cancionRenderer.asCard(cancion, "entradas",i);
            i++;

            textoPeaks345+=`#${peak} ${cancion.artistas} - ${cancion.titulo}
`;
        }
        
        html += `</tbody>
        </table>
        </div><br><br>`;

        

        html_total += html;
        }
    }

    
    html_total += `<div class="mt-4 mb-4 text-center">
            <h4 class="mb-3">Copiar peaks top 5</h4>
        <div class="d-flex flex-wrap justify-content-center gap-2">
        <button class="btn btn-sm btn-outline-secondary px-3" id="copiar-peaks345">
                        Copiar
                    </button>
                    </div>
    </div> <br><br>`;

    bodyDiv.innerHTML = html_total;

    const botones = bodyDiv.querySelectorAll("[id^='copiar-']");

    botones.forEach(boton => {

        boton.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(`${textoPeaks345}`);
            } catch (err) {
                console.error(err);
            }
        });
    });
}

async function rdpsAño() {

    const año = buscar();
    if (!año) return;

    document.getElementById("title-entradas-de-año").innerHTML = `Récords de permanencia en ${año}`;

    const bodyDiv = document.getElementById("resumen-año");
    bodyDiv.replaceChildren();

    let { data, error } = await supabase
            .from("vista_hitos_permanencia")
            .select("*")
            .gte("fecha_inicio", `${año}-01-01`)
            .lt("fecha_inicio", `${Number(año) + 1}-01-01`)
            .order("fecha_inicio");

    let { data: canciones_fin_año, error: error2 } = await supabase
        .rpc("vista_lista_fin_de_año", {
            anio: año
        });

    if (error2) throw error2;

    const dicc_sem_total = Object.fromEntries(canciones_fin_año.map(c => [c.id, c.sem_total]));
    

    let html = `<div class="tabla-scroll">
        <table class="table tabla-grande">
            <thead>
                <tr>
                    <th scope="col" style="width:35px;"></th>
                    <th scope="col"></th>
                    <th scope="col" style="width:180px;">Canción</th>
                    <th scope="col">Artistas</th>
                    <th scope="col" style="width:150px;">Semanas como RDP</th>
                    <th scope="col" style="width:150px;">Semanas totales</th>
                    <th scope="col" style="width:285px;">Fechas</th>
                    <th scope="col" style="width:40px;"></th>
                </tr>
            </thead>
            <tbody id="body-rdps-año">`;
    const dicc_titulos = {}
    for (let cancion of data) {
        let titulo = cancion.rdp_id

        if(!Object.hasOwn(dicc_titulos, titulo)){
            dicc_titulos[titulo]={nombre: cancion.titulo, artistas: cancion.artistas, portada_url: cancion.portada_url, semanas:[], fechas:[], sem_total:dicc_sem_total[titulo], primera_fecha:cancion.fecha_inicio};
        }
        dicc_titulos[titulo].semanas.push(cancion.rdp_sem);
        let fecha = cancion.fecha_inicio;
        let fecha_final = `${fecha[8]}${fecha[9]}/${fecha[5]}${fecha[6]}`;
        dicc_titulos[titulo].fechas.push(fecha_final);
    }
    let i = 1;
    let lista_textos=[""];
    const emojis = [
                "0️⃣", "1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣",
                "6️⃣", "7️⃣", "8️⃣", "9️⃣"];
    
    const canciones_ordenadas = Object.values(dicc_titulos).sort((a, b) => a.primera_fecha.localeCompare(b.primera_fecha));
    for (let valor of canciones_ordenadas){
        html += asCardRdp(valor,i);
        

        let emoji_num = "";
        for (let n of String(i)){
            emoji_num+=emojis[n];
        }
        i++;

        let sem = valor.semanas.length;
        let plural = sem>1?"semanas":"semana";
        lista_textos.push(`${emoji_num} ${valor.artistas} - ${valor.nombre}

RDP durante ${sem} ${plural}: ${valor.fechas.join(", ")}
Salió con ${valor.sem_total} semanas`);



    }
    html += `</tbody>
        </table>
        </div><br><br>`;

    bodyDiv.innerHTML = html;

    const botones = bodyDiv.querySelectorAll("[id^='copiar-']");

    botones.forEach(boton => {
        const i = Number(boton.id.replace("copiar-", ""));

        boton.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(`${lista_textos[i]}`);
            } catch (err) {
                console.error(err);
            }
        });
    });
}

function asCardRdp(cancion,i) {

        let html = `<tr>
        <td scope="col">${i}</td>
        <td scope="col" class="portada-cell"><img src="${cancion.portada_url && cancion.portada_url !== 'NO_ENCONTRADA' ? cancion.portada_url : 'https://quinpart.com/imgs/placeholder.svg'}"
         class="rounded portada-img"></td>
<td scope="col">${cancion.nombre}</td>
<td scope="col" class="artistas-cell">${cancion.artistas}</td>
<td scope="col">${cancion.semanas.length}</td>
<td scope="col">${cancion.sem_total}</td>
<td scope="col">${cancion.fechas.join(", ")}</td>
<td scope="col"><button class="btn btn-sm btn-outline-secondary" id="copiar-${i}">
                        <i class="fa-regular fa-copy" style="color: rgb(132, 132, 132);"></i>
                    </button></td>
</tr>`;


        return html;

}

document.addEventListener("DOMContentLoaded", main);
