import { Resolver } from "node:dns/promises";

export async function verifyMongoSrvUri(uri) {
  if (!uri.startsWith("mongodb+srv://")) return;

  const hostname = new URL(uri).hostname;
  const srvRecord = `_mongodb._tcp.${hostname}`;
  const resolver = new Resolver();
  let timeout;

  try {
    const records = await Promise.race([
      resolver.resolveSrv(srvRecord),
      new Promise((_, reject) => {
        timeout = setTimeout(() => {
          resolver.cancel();
          reject(new Error("MongoDB SRV DNS lookup timed out."));
        }, 5000);
      }),
    ]);

    if (!records.length) {
      throw new Error("MongoDB SRV DNS lookup returned no records.");
    }
  } catch (error) {
    const wrapped = new Error(
      `Unable to resolve MongoDB SRV record for ${hostname}. Verify the cluster hostname copied from MongoDB Atlas and check that this network's DNS can resolve ${srvRecord}.`,
      { cause: error },
    );
    wrapped.code = error.code || "MONGO_SRV_LOOKUP_FAILED";
    throw wrapped;
  } finally {
    clearTimeout(timeout);
  }
}
