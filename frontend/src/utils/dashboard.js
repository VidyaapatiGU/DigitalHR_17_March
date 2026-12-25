const normalizeReference = (reference) =>
  reference && typeof reference === 'object' ? reference._id : reference;

export const getActiveClientReferenceIds = (clients = []) =>
  new Set(
    clients
      .flatMap((client) => [client?._id, client?.user_id])
      .map(normalizeReference)
      .filter(Boolean)
      .map(String)
  );

export const countActiveUsersForClients = (users = [], activeClientIds = new Set()) =>
  users.filter((user) => {
    const clientId = normalizeReference(user?.client_id);
    return (
      user?.active !== false &&
      user?.approved !== false &&
      activeClientIds.has(String(clientId || ''))
    );
  }).length;
