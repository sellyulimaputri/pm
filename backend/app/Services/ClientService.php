<?php

namespace App\Services;

use App\Models\Client;

class ClientService
{
    public function getAll()
    {
        return Client::latest()->get();
    }

    public function getById($id)
    {
        return Client::findOrFail($id);
    }

    public function create(array $data)
    {
        return Client::create($data);
    }

    public function update(Client $client, array $data)
    {
        $client->update($data);

        return $client;
    }

    public function delete(Client $client)
    {
        return $client->delete();
    }
}