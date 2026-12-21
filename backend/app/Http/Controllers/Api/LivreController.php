<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Livre;
use Illuminate\Http\Request;

class LivreController extends Controller
{
    // Afficher tous les livres
    public function index()
    {
        return response()->json(Livre::all(), 200);
    }

    // Afficher un livre
    public function show($id)
    {
        $livre = Livre::find($id);

        if (!$livre) {
            return response()->json([
                'message' => 'Livre introuvable'
            ], 404);
        }

        return response()->json($livre, 200);
    }

    // Ajouter un livre
    public function store(Request $request)
    {
        $validated = $request->validate([
            'titre' => 'required|string|max:255',
            'auteur' => 'required|string|max:150',
            'prix' => 'required|numeric|min:0',
            'quantite' => 'required|integer|min:0',
        ]);

        $livre = Livre::create($validated);

        return response()->json($livre, 201);
    }

    // Modifier complètement ou partiellement
    public function update(Request $request, $id)
    {
        $livre = Livre::find($id);

        if (!$livre) {
            return response()->json([
                'message' => 'Livre introuvable'
            ], 404);
        }

        $partial = $request->isMethod('patch');

        $validated = $request->validate([
            'titre' => ($partial ? 'sometimes|' : 'required|') . 'string|max:255',
            'auteur' => ($partial ? 'sometimes|' : 'required|') . 'string|max:150',
            'prix' => ($partial ? 'sometimes|' : 'required|') . 'numeric|min:0',
            'quantite' => ($partial ? 'sometimes|' : 'required|') . 'integer|min:0',
        ]);

        $livre->update($validated);

        return response()->json($livre, 200);
    }

    // Supprimer un livre
    public function destroy($id)
    {
        $livre = Livre::find($id);

        if (!$livre) {
            return response()->json([
                'message' => 'Livre introuvable'
            ], 404);
        }

        $livre->delete();

        return response()->json([
            'message' => 'Livre supprimé avec succès'
        ], 200);
    }
}

