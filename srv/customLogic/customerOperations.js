async function ReadCustomer(req) {

    console.log("hited the READ fuction")
    const tx = cds.transaction(req)
    const result =
        await tx.run(
            SELECT.from('my.sales.Customer')
        );

    return result;

}


async function insertCustomer(req) {
    const tx = cds.transaction(req);

    // 1) Extract payload (you can also use req.data directly)
    const { name, email, ID } = req.data || {};

    // 2) Lightweight validation
    if (!name) return req.reject(400, 'name is required');
    if (!email) return req.reject(400, 'email is required');

    // 3) Optional: check for duplicates (e.g., unique email)
    const exists = await tx.run(
        SELECT.one.from('my.sales.Customer').where({ email })
    );
    if (exists) return req.reject(409, `Customer with email "${email}" already exists`);

    // 4) INSERT – let CAP generate UUID if ID is missing
    const [created] = await tx.run(
        INSERT.into('my.sales.Customer')
            .entries({ ID, name, email })
    );

    return created;
}


async function deleteCustomer(req) {
  const tx = cds.transaction(req);

  // 1) Extract ID from request
  const { ID } = req.data || {};
  if (!ID) return req.reject(400, 'Customer ID is required');

  // 2) Optional safety check: ensure customer exists
  const customer = await tx.run(
    SELECT.one.from('my.sales.Customer').where({ ID })
  );
  if (!customer) {
    return req.reject(404, `Customer with ID ${ID} not found`);
  }

  // 3) Optional: Check if customer has existing orders
//   const hasOrders = await tx.run(
//     SELECT.one.from('my.sales.Order').where({ customer_ID: ID })
//   );
//   if (hasOrders) {
//     return req.reject(400, 'Customer cannot be deleted because they have existing orders');
//   }

  // 4) Perform the DELETE
  const result = await tx.run(
    DELETE.from('my.sales.Customer').where({ ID })
  );

  return {
    message: 'Customer deleted successfully',
    deleted: result
  };
}


async function updateCustomer(req) {
  const tx = cds.transaction(req);

  // 1) Extract ID and payload
  const { ID } = req.data || {};
  if (!ID) return req.reject(400, 'Customer ID is required');

  // 2) Fetch current row to verify existence
  const existing = await tx.run(
    SELECT.one.from('my.sales.Customer').where({ ID })
  );
  if (!existing) {
    return req.reject(404, `Customer with ID ${ID} not found`);
  }

  // 3) Build patch (only update provided fields)
  const patch = {};
  if (req.data.name !== undefined) {
    const name = String(req.data.name).trim();
    if (!name) return req.reject(400, 'name cannot be empty');
    patch.name = name;
  }

  if (req.data.email !== undefined) {
    let email = String(req.data.email).trim().toLowerCase();
    if (!email) return req.reject(400, 'email cannot be empty');

    // Optional: simple email check if your CDS doesn't have @assert.format
    // const simpleEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    // if (!simpleEmail.test(email)) return req.reject(400, 'Invalid email format');

    // 4) Prevent duplicate email (other rows)
    const duplicate = await tx.run(
      SELECT.one.from('my.sales.Customer')
        .where({ email })
        .and(`ID !=`, ID)
    );
    if (duplicate) {
      return req.reject(409, `Another customer already uses email "${email}"`);
    }
    patch.email = email;
  }

  // Nothing to update?
  if (Object.keys(patch).length === 0) {
    return req.reject(400, 'No updatable fields provided');
  }

  // 5) Perform the UPDATE (managed fields modifiedAt/By will be set by CAP)
  const result = await tx.run(
    UPDATE('my.sales.Customer').set(patch).where({ ID })
  );

  // `result` is number of affected rows; return the latest state
  if (result === 0) {
    // (Very unlikely now, but safe)
    return req.reject(404, `Customer with ID ${ID} not found`);
  }

  // 6) Return updated row
  const updated = await tx.run(
    SELECT.one.from('my.sales.Customer').where({ ID })
  );

  return updated;
}



module.exports = { ReadCustomer, insertCustomer,deleteCustomer };