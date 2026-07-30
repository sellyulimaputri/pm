<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ClientRequest;
use App\Http\Resources\ClientResource;
use App\Models\Client;
use App\Services\ClientService;
use App\Traits\ApiResponse;

class ClientController extends Controller
{
    use ApiResponse;

    public function __construct(
        protected ClientService $clientService
    ) {}

    public function index()
    {
        return $this->success(
            ClientResource::collection(
                $this->clientService->getAll()
            )
        );
    }

    public function store(ClientRequest $request)
    {
        $client = $this->clientService->create(
            $request->validated()
        );

        return $this->success(
            new ClientResource($client),
            'Client berhasil dibuat',
            201
        );
    }

    public function show(Client $client)
    {
        return $this->success(
            new ClientResource($client)
        );
    }

    public function update(
        ClientRequest $request,
        Client $client
    ) {

        $client = $this->clientService->update(
            $client,
            $request->validated()
        );

        return $this->success(
            new ClientResource($client),
            'Client berhasil diupdate'
        );
    }

    public function destroy(Client $client)
    {
        $this->clientService->delete($client);

        return $this->success(
            null,
            'Client berhasil dihapus'
        );
    }
}