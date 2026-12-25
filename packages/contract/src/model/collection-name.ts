/**
 * The name of a collection, which is also the last segment of its address: `…/<name>`. What stands
 * before it is given by the server.
 *
 * **It is an open type here, not a list.** The contract doesn't know which collections there are,
 * and can't: a product declares them, and every product has its own.
 *
 * The closed list lives in the domain package of the product, such as an enum `Collection`. Its
 * member goes into `defineModel`, and the literal reaches the model: the type of `orderModel.name`
 * is `Collection.Orders` and not `string`. So the open type here takes nothing from the safety
 * inside a product.
 */
export type CollectionName = string;
