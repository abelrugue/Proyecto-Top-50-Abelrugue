"use strict";

import { cancionRenderer } from "./renderers/render_tops.js";
import { messageRenderer } from './renderers/messages.js';
import { sessionManager } from "./utils/session.js";
import { supabase } from "./supabase.js";

async function main() {
    try {

        let btn_segun_entradas = document.getElementById("btn-segun-entradas");
        if (btn_segun_entradas) {
            btn_segun_entradas.addEventListener("click", segunEntradas);
        }

        let btn_segun_n1 = document.getElementById("btn-segun-n1");
        if (btn_segun_n1) {
            btn_segun_n1.addEventListener("click", segunN1);
        }

        await segunEntradas();


    } catch (err) {
        messageRenderer.showErrorMessage(err);
    }
}

async function segunEntradas() {
    const bodyDiv = document.getElementById("body-top-entradas-n1");
    bodyDiv.replaceChildren();

    document.getElementById("top-entradas-n1").innerHTML = `Top de artistas según entradas`;

    let html = `<div class="tabla-scroll">
            <table class="table">
                <thead>
                    <tr>
                        <th scope="col">#</th>
                        <th scope="col">Artista</th>
                        <th scope="col">Entradas</th>
                    </tr>
                </thead>
                <tbody id="body-entradas">`;
    html += await cancionRenderer.asCardGallery(); 
    html += `</tbody>
            </table>
        </div>`;

    bodyDiv.innerHTML = html;

}

async function segunN1() {
    const bodyDiv = document.getElementById("body-top-entradas-n1");
    bodyDiv.replaceChildren();

    document.getElementById("top-entradas-n1").innerHTML = `Top de artistas según números 1`;

    let html = `<div class="tabla-scroll">
            <table class="table">
                <thead>
                    <tr>
                        <th scope="col">#</th>
                        <th scope="col">Artista</th>
                        <th scope="col">Números 1</th>
                    </tr>
                </thead>
                <tbody id="body-num1">`;
    html += await cancionRenderer.asCardGallery_n1(); 
    html += `</tbody>
            </table>
        </div>`;

    bodyDiv.innerHTML = html;

}



document.addEventListener("DOMContentLoaded", main);