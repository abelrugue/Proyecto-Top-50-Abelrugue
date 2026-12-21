"use strict";

import { supabase } from "./supabase.js";
import { messageRenderer } from './renderers/messages.js';
import { parseHTML } from "/js/utils/parseHTML.js";
async function main() {
    try {
        document.getElementById("año-unos-form").addEventListener("submit", e => {
            e.preventDefault();
            buscar();
        });

        const params = new URLSearchParams(window.location.search);

        let { data: fecha_ultima, error: error_ultima } = await supabase
            .from("vista_ultima_fecha")
            .select("fecha_ultima")
            .single();

        if (error_ultima) throw error_ultima;

        const año = params.get("año") ?? new Date(fecha_ultima.fecha_ultima).getFullYear();

        document.getElementById("año-input").value = año;

        await cargarLista(año);



    } catch (err) {
        messageRenderer.showErrorMessage(err);
    }
}


function buscar() {
    const año = document.getElementById("año-input").value;
    if (!año) return;

    history.pushState({}, "", `?año=${año}`);

    const lista = document.getElementById("div-año-unos");
    lista.replaceChildren();

    cargarLista(año);


}

async function cargarLista(año) {

    document.getElementById("title-año-unos").innerHTML = `Números 1 de ${año}`;

    let { data, error } = await supabase
        .rpc("vista_numeros_1", {
            anio: año
        });


    if (error) throw error;

    const bodyDiv = document.getElementById("div-año-unos");

    let lista_meses = [[],[],[],[],[],[],[],[],[],[],[],[],[]];

    let html_total = '';
    for (let cancion of data) {
        html_total += asCard(cancion);

        let mes = `${cancion.fecha[5]}${cancion.fecha[6]}`;
        if (mes[0]==0){
            lista_meses[mes[1]].push(cancion)
        }else{
            lista_meses[mes].push(cancion)
        }
    }

    const emojis = [
                "0️⃣", "1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣",
                "6️⃣", "7️⃣", "8️⃣", "9️⃣"];

    const meses = ["", "ENERO", "FEBRERO","MARZO","ABRIL","MAYO","JUNIO","JULIO","AGOSTO","SEPTIEMBRE","OCTUBRE","NOVIEMBRE","DICIEMBRE"];
    let html_btnes = `
        <div class="mt-4 mb-4 text-center">
            <h4 class="mb-3">Copiar números 1 por mes</h4>
        <div class="d-flex flex-wrap justify-content-center gap-2">`;

    let lista_meses_textos = ["", "", "","","","","","","","","","",""];

    for (let i = 1; i <= 12; i++) {
        let html_btn_mes = `<button class="btn btn-sm btn-outline-secondary px-3" id="copiar-${i}">
                        ${meses[i]}
                    </button>`;

        html_btnes += html_btn_mes;

        lista_meses_textos[i]+=`*${meses[i]}*
        
        `;
        for (let cancion of lista_meses[i]){
            let fecha = cancion.fecha;
            let fechaFinal = `${fecha[8]}${fecha[9]}/${fecha[5]}${fecha[6]}`;
            let num_semana = String(cancion.num_semana);
            let emoji_num = "";
            for (let n of num_semana){
                emoji_num+=emojis[n];
            }
            lista_meses_textos[i]+=`${emoji_num} ${fechaFinal} ${cancion.artistas} - ${cancion.titulo}
            `;
        }
    }

    html_btnes += `
        </div>
    </div>`;


    
    bodyDiv.innerHTML = html_total + html_btnes + `<br><br>`;

    const botones = bodyDiv.querySelectorAll("[id^='copiar-']");

    botones.forEach(boton => {
        const i = Number(boton.id.replace("copiar-", ""));

        boton.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(`${lista_meses_textos[i]}`);
            } catch (err) {
                console.error(err);
            }
        });
    });

}

function asCard(cancion) {

    let fecha = cancion.fecha;
    let fechaFinal = `${fecha[8]}${fecha[9]}/${fecha[5]}${fecha[6]}`;

    let html = `
        <div class="card mb-2 p-1">
            <div class="row g-1 align-items-center m-0">
                <div class="col-2 col-md-2 text-center" >
                    <h3 class="mb-0 años-uno-fecha" >${fechaFinal}</h3>
                </div>
                <div class="col-2 col-md-2">
                    <img src="${cancion.portada_url && cancion.portada_url !== 'NO_ENCONTRADA' ? cancion.portada_url : 'https://quinpart.com/imgs/placeholder.svg'}"
                    class="img-fluid rounded w-100 h-100 object-fit-cover">
                </div>
                <div class="col-6 col-md-6 d-flex align-items-center">
                    <div class="card-body">
                        <h3 class="card-title">${cancion.titulo}</h3>
                        <p class="card-text">${cancion.artistas}</p>

                    </div>
                </div>
                    <div class="col-2 col-md-2 d-flex align-items-center justify-content-center">                       
                        <span class="badge rounded-pill bg-success semana-badge">Sem. ${cancion.num_semana}</span>
                        
                    </div>
                </div>


            </div>
        </div>
        `;

    return html;

}

document.addEventListener("DOMContentLoaded", main);
